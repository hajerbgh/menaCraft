import re, os
import httpx
from models.schemas import AnalyzeRequest, ServiceResult

try:
    import whois
    WHOIS_AVAILABLE = True
except ImportError:
    WHOIS_AVAILABLE = False

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"

TRUSTED = {
    "reuters.com","apnews.com","bbc.com","lemonde.fr",
    "aljazeera.com","france24.com","tap.info.tn","mosaiquefm.net",
    "shemsfm.net","businessnews.com.tn","leaders.com.tn"
}
SUSPICIOUS = {"infowars.com","naturalnews.com","breitbart.com"}
BAD_PATTERNS = [r"breaking.?news\d+", r"[\w-]+\.(tk|ml|ga|cf)$", r"news\d{2,}", r"urgent.?info"]
BAD_ACCOUNTS = ["breaking","urgent","truth","real","official","عاجل","هام","خبر"]


async def check_source_credibility(req: AnalyzeRequest) -> ServiceResult:
    score, flags, detail = 0.5, [], []

    # ── 1. Domain check ──────────────────────────────────────────
    if req.source_url:
        domain = _domain(req.source_url)

        if domain in TRUSTED:
            score = 0.85
            detail.append(f"Source fiable: {domain}")

        elif domain in SUSPICIOUS:
            score = 0.10
            flags.append(f"Source non fiable répertoriée: {domain}")

        else:
            for p in BAD_PATTERNS:
                if re.search(p, domain, re.I):
                    score = 0.20
                    flags.append(f"Domaine suspect: {domain}")
                    break

        # ── 2. WHOIS — âge du domaine ─────────────────────────────
        if WHOIS_AVAILABLE and score == 0.5:
            whois_result = _check_whois(domain)
            if whois_result:
                flags.append(whois_result)
                score = min(score, 0.30)

    # ── 3. Account heuristics ─────────────────────────────────────
    if req.account_name:
        name = req.account_name.lower()
        if any(k in name for k in BAD_ACCOUNTS):
            score = min(score, 0.35)
            flags.append(f"Nom de compte suspect: @{req.account_name}")
        if re.search(r"\d{4,}$", req.account_name):
            score = min(score, 0.40)
            flags.append("Compte potentiellement bot (chiffres à la fin)")

    # ── 4. Groq — analyse style d'écriture ───────────────────────
    if req.text and GROQ_API_KEY and len(req.text) > 30:
        style_result = await _analyze_writing_style(req.text, req.source_url)
        if style_result:
            flags.append(style_result["flag"])
            score = min(score, style_result["score"])
            if style_result.get("detail"):
                detail.append(style_result["detail"])

    return ServiceResult(
        score=round(score, 3),
        flags=flags,
        detail=" | ".join(detail) if detail else ""
    )


def _domain(url: str) -> str:
    m = re.search(r"https?://(?:www\.)?([^/?#]+)", url)
    return m.group(1).lower() if m else url.lower()


def _check_whois(domain: str) -> str | None:
    try:
        w = whois.whois(domain)
        from datetime import datetime, timezone
        created = w.creation_date
        if isinstance(created, list):
            created = created[0]
        if created:
            if created.tzinfo is None:
                created = created.replace(tzinfo=timezone.utc)
            age_days = (datetime.now(timezone.utc) - created).days
            if age_days < 180:
                return f"Domaine très récent ({age_days} jours) — suspect"
    except Exception:
        pass
    return None


async def _analyze_writing_style(text: str, source_url: str = None) -> dict | None:
    prompt = f"""Analyse ce texte uniquement sur son style d'écriture (pas le contenu):
Texte: {text[:600]}
Source: {source_url or 'inconnue'}

Réponds en JSON:
{{
  "manipulation_score": <0.0=neutre 1.0=très manipulatoire>,
  "style_flag": "<clickbait|alarmiste|neutre|sensationnaliste|propagande>",
  "detail": "<1 phrase sur le style>"
}}"""

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.1,
                    "max_tokens": 150,
                    "response_format": {"type": "json_object"},
                },
            )
        import json
        parsed = json.loads(resp.json()["choices"][0]["message"]["content"])
        manip  = float(parsed.get("manipulation_score", 0))
        style  = parsed.get("style_flag", "neutre")
        detail = parsed.get("detail", "")

        if manip > 0.6:
            return {
                "flag": f"Style {style} détecté",
                "score": 1.0 - manip,
                "detail": detail
            }
    except Exception:
        pass
    return None