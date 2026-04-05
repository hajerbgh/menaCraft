import os, httpx, asyncio
from models.schemas import AnalyzeRequest, ServiceResult

HIVE_API_KEY = os.getenv("HIVE_API_KEY", "")
HIVE_DEEPFAKE_URL = "https://api.thehive.ai/api/v2/task/sync/deepfake"
HIVE_AI_GEN_URL   = "https://api.thehive.ai/api/v2/task/sync/ai_generated_image_detection"

_SKIP = ["emoji", "static.xx", "1f6", "1f4", "1f9"]

async def analyze_deepfake(req: AnalyzeRequest) -> ServiceResult:
    image_url = req.image_url or req.video_url
    if not image_url:
        return ServiceResult(score=0.5, flags=[], detail="")
    if any(s in image_url for s in _SKIP):
        return ServiceResult(score=0.5, flags=[], detail="")
    if not HIVE_API_KEY:
        return ServiceResult(score=0.5, flags=["Hive: clé absente"], detail="Détection AI: indéterminée")

    headers = {
        "Authorization": f"token {HIVE_API_KEY}",
        "Content-Type": "application/json",
        "accept": "application/json",
    }
    payload = {"url": image_url}

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            df_resp, ai_resp = await asyncio.gather(
                client.post(HIVE_DEEPFAKE_URL, headers=headers, json=payload),
                client.post(HIVE_AI_GEN_URL,   headers=headers, json=payload),
                return_exceptions=True,
            )

        df_score  = _extract_hive_score(df_resp,  "deepfake")
        ai_score  = _extract_hive_score(ai_resp,  "ai_generated")

        flags, details = [], []

        if df_score is not None:
            authenticity = 1.0 - df_score
            if df_score > 0.70:
                flags.append(f"Deepfake détecté ({round(df_score*100)}% confiance Hive)")
            elif df_score > 0.40:
                flags.append("Possible manipulation faciale/vidéo détectée")
            details.append(f"Deepfake: {round(df_score*100)}% suspect")
        else:
            authenticity = 0.5

        if ai_score is not None:
            ai_authenticity = 1.0 - ai_score
            if ai_score > 0.80:
                flags.append(f"Image/vidéo générée par IA ({round(ai_score*100)}% confiance Hive)")
            elif ai_score > 0.50:
                flags.append("Possible contenu généré par IA")
            details.append(f"IA-généré: {round(ai_score*100)}% suspect")
        else:
            ai_authenticity = 0.5

        # Worst-case: take the minimum authenticity across both signals
        final_score = min(authenticity, ai_authenticity)
        detail = " | ".join(details) if details else "Authenticité: analyse Hive complétée"

        return ServiceResult(score=round(final_score, 3), flags=flags, detail=detail)

    except Exception:
        return ServiceResult(score=0.5, flags=[], detail="")


def _extract_hive_score(resp, class_name: str):
    """Extract score for a given class from a Hive API response."""
    try:
        if isinstance(resp, Exception) or resp.status_code != 200:
            return None
        output = resp.json().get("output", [])
        classes = output[0].get("classes", []) if output else []
        for cls in classes:
            if cls.get("class") == class_name:
                return float(cls["score"])
    except Exception:
        pass
    return None
