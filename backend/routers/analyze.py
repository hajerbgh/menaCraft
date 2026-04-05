from fastapi import APIRouter, HTTPException
from models.schemas import AnalyzeRequest, AnalyzeResponse, Verdict
from services.groq_service import analyze_context
from services.source_service import check_source_credibility
from services.deepfake_service import analyze_deepfake
from services.clip_service import analyze_image_text_coherence
from services.reverse_image_service import check_reverse_image
from services.video_service import analyze_video
import asyncio

router = APIRouter()

# Weights per content type — deepfake/vision dominate for images, groq dominates for text
_WEIGHTS = {
    "image": {"deepfake": 0.45, "vision": 0.25, "reverse": 0.15, "content": 0.10, "source": 0.05},
    "video": {"deepfake": 0.60, "vision": 0.20, "content":  0.10, "source":  0.10},
    "mixed": {"deepfake": 0.30, "vision": 0.20, "reverse": 0.15, "content":  0.25, "source": 0.10},
    "text":  {"content":  0.65, "source": 0.35},
}

_VIDEO_HINTS = (".mp4", ".mov", ".avi", ".webm", "video", "watch?v=", "youtu.be", "/reel/")


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest):
    if not req.text and not req.image_url and not req.video_url and not req.source_url:
        raise HTTPException(400, "Fournis au moins un texte, une image, une vidéo ou une URL.")

    has_image  = bool(req.image_url)
    has_video  = bool(req.video_url) or (
        req.image_url and any(h in req.image_url for h in _VIDEO_HINTS)
    )
    has_text   = bool(req.text)
    has_source = bool(req.source_url or req.account_name)

    if has_video:
        content_type = "video"
    elif has_image and has_text:
        content_type = "mixed"
    elif has_image:
        content_type = "image"
    else:
        content_type = "text"

    weights = _WEIGHTS[content_type]

    # Build task map — only include tasks that have non-zero weight
    tasks_map: dict = {}
    if has_video:
        tasks_map["deepfake"] = analyze_video(req)   # full video pipeline
    elif has_image and "deepfake" in weights:
        tasks_map["deepfake"] = analyze_deepfake(req)
    if has_image and has_text and "vision" in weights:
        tasks_map["vision"] = analyze_image_text_coherence(req)
    if has_image and "reverse" in weights:
        tasks_map["reverse"] = check_reverse_image(req)
    if (has_text or req.source_url) and "content" in weights:
        tasks_map["content"] = analyze_context(req)
    if (has_source or req.source_url) and "source" in weights:
        tasks_map["source"] = check_source_credibility(req)

    if not tasks_map:
        raise HTTPException(400, "Aucun service applicable pour ce contenu.")

    names   = list(tasks_map.keys())
    coros   = [tasks_map[n] for n in names]
    results = await asyncio.gather(*coros, return_exceptions=True)

    service_scores: dict[str, float] = {}
    weighted_sum  = 0.0
    total_weight  = 0.0
    flags: list[str] = []
    details: list[str] = []

    for name, r in zip(names, results):
        if isinstance(r, Exception):
            continue
        w = weights.get(name, 0.0)
        if w == 0.0 or (r.score == 0.5 and not r.flags and not r.detail):
            continue  # service returned no signal, exclude from scoring
        service_scores[name] = round(r.score, 3)
        weighted_sum  += r.score * w
        total_weight  += w
        flags.extend(r.flags)
        if r.detail:
            details.append(r.detail)

    score = round(weighted_sum / total_weight, 3) if total_weight > 0 else 0.5

    n = len(service_scores)
    confidence = "high" if n >= 3 else "medium" if n == 2 else "low"

    if score >= 0.70:   verdict, label = Verdict.RELIABLE, "Fiable"
    elif score >= 0.40: verdict, label = Verdict.DOUBTFUL, "Douteux"
    else:               verdict, label = Verdict.FAKE,     "Fake"

    seen = set()
    unique_flags = [f for f in flags if not (f in seen or seen.add(f))]

    return AnalyzeResponse(
        verdict=verdict,
        label=label,
        score=score,
        confidence=confidence,
        flags=unique_flags,
        explanation=" | ".join(details) or "Analyse complétée.",
        service_scores=service_scores if service_scores else None,
        content_type=content_type,
    )
