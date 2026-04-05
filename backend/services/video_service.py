"""
Video analysis service.
- YouTube: extracts thumbnail → Hive AI-gen + Groq Vision
- Direct .mp4/.webm: sends URL directly to Hive deepfake video API
- Groq: contextual analysis of title/description/account
"""
import re, os, httpx, json, asyncio
from models.schemas import AnalyzeRequest, ServiceResult

HIVE_API_KEY = os.getenv("HIVE_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"

HIVE_DEEPFAKE_URL = "https://api.thehive.ai/api/v2/task/sync/deepfake"
HIVE_AI_GEN_URL   = "https://api.thehive.ai/api/v2/task/sync/ai_generated_image_detection"

_YT_PATTERN = re.compile(
    r'(?:youtube\.com/watch\?v=|youtu\.be/|youtube\.com/embed/|youtube\.com/shorts/)'
    r'([a-zA-Z0-9_-]{11})'
)


def extract_youtube_id(url: str) -> str | None:
    m = _YT_PATTERN.search(url)
    return m.group(1) if m else None


def youtube_thumbnail(video_id: str) -> str:
    return f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg"


async def analyze_video(req: AnalyzeRequest) -> ServiceResult:
    url = req.video_url or req.image_url or ""
    if not url:
        return ServiceResult(score=0.5, flags=[], detail="")

    yt_id      = extract_youtube_id(url)
    thumb_url  = youtube_thumbnail(yt_id) if yt_id else None
    analyze_url = thumb_url or url       # fallback to direct URL for mp4/webm

    scores, flags, details = [], [], []

    # --- Hive analysis on thumbnail or direct video URL ---
    if HIVE_API_KEY and analyze_url:
        hive_score = await _hive_analyze(analyze_url)
        if hive_score is not None:
            authenticity = 1.0 - hive_score
            scores.append(authenticity)
            if hive_score > 0.70:
                flags.append(f"Vidéo/miniature générée par IA ({round(hive_score*100)}% confiance Hive)")
            elif hive_score > 0.45:
                flags.append("Possible contenu vidéo manipulé ou généré par IA")
            details.append(f"Hive vidéo: {round(hive_score*100)}% suspect")

    # --- Groq Vision on thumbnail ---
    if GROQ_API_KEY and thumb_url:
        vision_score = await _groq_vision(thumb_url, req.text)
        if vision_score is not None:
            scores.append(vision_score)
            if vision_score < 0.40:
                flags.append("Miniature vidéo présente des artefacts de génération IA")
            details.append(f"Vision miniature: {round(vision_score*100)}%")

    # --- Groq contextual analysis ---
    if GROQ_API_KEY and (req.text or req.account_name):
        ctx_score = await _groq_context(req, yt_id)
        if ctx_score is not None:
            scores.append(ctx_score)
            if ctx_score < 0.40:
                flags.append("Contexte vidéo suspect (compte, titre ou description)")
            details.append(f"Contexte: {round(ctx_score*100)}%")

    if not scores:
        return ServiceResult(score=0.5, flags=[], detail="")

    final = round(sum(scores) / len(scores), 3)
    return ServiceResult(score=final, flags=flags, detail=" | ".join(details))


async def _hive_analyze(url: str) -> float | None:
    headers = {"Authorization": f"token {HIVE_API_KEY}", "Content-Type": "application/json"}
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            df, ai = await asyncio.gather(
                client.post(HIVE_DEEPFAKE_URL, headers=headers, json={"url": url}),
                client.post(HIVE_AI_GEN_URL,   headers=headers, json={"url": url}),
                return_exceptions=True,
            )
        scores = []
        for resp, cls_name in [(df, "deepfake"), (ai, "ai_generated")]:
            if isinstance(resp, Exception) or resp.status_code != 200:
                continue
            for cls in resp.json().get("output", [{}])[0].get("classes", []):
                if cls.get("class") == cls_name:
                    scores.append(float(cls["score"]))
        return max(scores) if scores else None
    except Exception:
        return None


async def _groq_vision(thumb_url: str, text: str | None) -> float | None:
    ctx = f'Titre/description: "{text[:400]}"' if text else "Aucune description."
    prompt = f"""Analyse cette miniature de vidéo.
{ctx}
Y a-t-il des artefacts IA visibles (visage synthétique, texte malformé, contours fondus)?
Réponds en JSON: {{"authenticity_score": <0.0=IA 1.0=réelle>, "note": "<1 phrase>"}}"""
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.post(GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={"model": "llama-3.2-11b-vision-preview",
                      "messages": [{"role": "user", "content": [
                          {"type": "image_url", "image_url": {"url": thumb_url}},
                          {"type": "text", "text": prompt}
                      ]}],
                      "temperature": 0.1, "max_tokens": 150,
                      "response_format": {"type": "json_object"}})
        data = resp.json()
        if "error" in data:
            return None
        parsed = json.loads(data["choices"][0]["message"]["content"])
        return float(parsed.get("authenticity_score", 0.5))
    except Exception:
        return None


async def _groq_context(req: AnalyzeRequest, yt_id: str | None) -> float | None:
    parts = []
    if req.text:         parts.append(f"Titre/description: {req.text[:600]}")
    if req.account_name: parts.append(f"Compte: @{req.account_name}")
    if req.platform:     parts.append(f"Plateforme: {req.platform}")
    if yt_id:            parts.append(f"Vidéo YouTube ID: {yt_id}")

    prompt = "\n".join(parts) + """

Cette vidéo est-elle susceptible d'être un deepfake, manipulée ou sortie de son contexte?
Réponds en JSON: {"credibility_score": <0.0=fake 1.0=fiable>, "reason": "<1 phrase>"}"""
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={"model": "llama-3.3-70b-versatile",
                      "messages": [{"role": "user", "content": prompt}],
                      "temperature": 0.1, "max_tokens": 150,
                      "response_format": {"type": "json_object"}})
        data = resp.json()
        if "error" in data:
            return None
        parsed = json.loads(data["choices"][0]["message"]["content"])
        return float(parsed.get("credibility_score", 0.5))
    except Exception:
        return None
