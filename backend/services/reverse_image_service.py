"""
Reverse Image Search service — Axe 2 du sujet: Contextual Consistency
Détecte si une image est réutilisée hors contexte (ex: photo de 2015 présentée comme récente).

Stratégie:
1. SerpAPI Google Reverse Image Search si SERP_API_KEY disponible
2. Sinon: analyse heuristique URL + Groq contextual reasoning
"""
import httpx, os, json
from models.schemas import AnalyzeRequest, ServiceResult

SERP_API_KEY = os.getenv("SERP_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"
SERP_URL     = "https://serpapi.com/search.json"


async def check_reverse_image(req: AnalyzeRequest) -> ServiceResult:
    if not req.image_url:
        return ServiceResult(score=0.5, flags=[], detail="")

    if SERP_API_KEY:
        return await _serpapi_reverse_search(req)
    else:
        return await _groq_context_check(req)


async def _serpapi_reverse_search(req: AnalyzeRequest) -> ServiceResult:
    """Reverse image search via SerpAPI Google Lens."""
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.get(SERP_URL, params={
                "engine": "google_reverse_image",
                "image_url": req.image_url,
                "api_key": SERP_API_KEY,
            })

        data = resp.json()
        results = data.get("image_results", [])
        inline  = data.get("inline_images", [])

        if not results and not inline:
            return ServiceResult(
                score=0.65,
                flags=[],
                detail="Recherche inversée: image non trouvée dans les bases connues"
            )

        # Check if found results match the claimed context
        all_titles = [r.get("title", "") + " " + r.get("snippet", "") for r in results[:5]]
        combined   = " ".join(all_titles).lower()

        # If text context exists, check alignment
        flags   = []
        score   = 0.75
        detail  = f"Recherche inversée: {len(results)} résultats trouvés"

        if req.text:
            keywords = set(req.text.lower().split())
            overlap  = sum(1 for kw in keywords if len(kw) > 4 and kw in combined)
            if overlap == 0 and len(results) > 2:
                flags.append("Image trouvée dans un contexte différent du texte")
                score = 0.35
                detail = "Recherche inversée: image réutilisée hors contexte probable"
            elif overlap >= 2:
                score  = 0.85
                detail = "Recherche inversée: image cohérente avec le contexte"

        return ServiceResult(score=round(score, 3), flags=flags, detail=detail)

    except Exception as e:
        return ServiceResult(score=0.5, flags=[], detail="Recherche inversée: indéterminée")


async def _groq_context_check(req: AnalyzeRequest) -> ServiceResult:
    """
    Fallback sans SerpAPI: Groq analyse si le contexte textuel est cohérent
    avec le type d'image et détecte les patterns de réutilisation connus.
    """
    if not GROQ_API_KEY or not req.text:
        return ServiceResult(score=0.5, flags=[], detail="")

    # Heuristic: check image URL for known stock/recycled image patterns
    url = req.image_url or ""
    recycled_hints = ["getty", "shutterstock", "istockphoto", "depositphoto",
                      "123rf", "alamy", "dreamstime", "stock"]
    if any(h in url.lower() for h in recycled_hints):
        return ServiceResult(
            score=0.30,
            flags=["Image stock/banque d'images utilisée comme preuve"],
            detail="Recherche inversée: image de banque détectée — probable réutilisation"
        )

    try:
        prompt = f"""Un post avec ce texte utilise une image. Évalue si le texte décrit un événement réel récent qui pourrait utiliser une image recyclée hors contexte.

Texte: "{req.text[:600]}"
URL de l'image: {url}

Réponds en JSON:
{{
  "context_score": <float 0.0=image clairement hors-contexte 1.0=contexte cohérent>,
  "recycling_risk": <"high"|"medium"|"low">,
  "reason": "<1 phrase>"
}}"""

        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.1,
                    "max_tokens": 200,
                    "response_format": {"type": "json_object"},
                },
            )

        data   = resp.json()
        parsed = json.loads(data["choices"][0]["message"]["content"])

        score  = float(parsed.get("context_score", 0.5))
        risk   = parsed.get("recycling_risk", "low")
        reason = parsed.get("reason", "")

        flags = []
        if risk == "high":
            flags.append("Risque élevé de réutilisation d'image hors contexte")
        elif risk == "medium":
            flags.append("Possible réutilisation d'image dans un nouveau contexte")

        return ServiceResult(
            score=round(score, 3),
            flags=flags,
            detail=f"Contexte image: {reason}"
        )

    except Exception:
        return ServiceResult(score=0.5, flags=[], detail="")
