import httpx, os, json
from models.schemas import AnalyzeRequest, ServiceResult

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"
VISION_MODEL = "llama-3.2-11b-vision-preview"   # stable Groq vision model

_PROMPT = """Tu es un expert en détection de manipulations visuelles et de contenu généré par IA.

Contexte du post: {text_context}

IMPORTANT — ne pénalise QUE les vrais problèmes:
- Photo floue / mauvaise qualité → NORMAL, ne pas pénaliser (overall_score >= 0.80)
- Portrait personnel, animal, voiture, maison dans un post personnel → cohérence NORMALE
- Artefacts IA RÉELS à détecter: doigts impossibles/fusionnés, texte illisible à l'intérieur de l'image, contours qui fondent, visage avec symétrie géométrique parfaite irréelle
- Détournement RÉEL: même image utilisée pour un événement complètement différent (autre pays, autre date)
- Post anodin (animal, nourriture, vie quotidienne) → overall_score = 0.85 minimum

Réponds UNIQUEMENT en JSON valide:
{{
  "coherence_score": <float 0.0-1.0>,
  "authenticity_score": <float 0.0=IA/manipulée 1.0=réelle>,
  "overall_score": <float 0.0-1.0>,
  "flags": [<max 2 signaux de manipulation RÉELLE — [] si rien de clairement suspect>],
  "analysis": "<1 phrase factuelle en français>"
}}"""

async def analyze_image_text_coherence(req: AnalyzeRequest) -> ServiceResult:
    if not req.image_url:
        return ServiceResult(score=0.5, flags=[], detail="")
    if not GROQ_API_KEY:
        return ServiceResult(score=0.5, flags=[], detail="Vision: indéterminé")

    text_context = f'"{req.text[:600]}"' if req.text else "Aucun texte fourni."
    prompt = _PROMPT.format(text_context=text_context)

    try:
        async with httpx.AsyncClient(timeout=25) as client:
            resp = await client.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": VISION_MODEL,
                    "messages": [{
                        "role": "user",
                        "content": [
                            {"type": "image_url", "image_url": {"url": req.image_url}},
                            {"type": "text", "text": prompt},
                        ],
                    }],
                    "temperature": 0.1,
                    "max_tokens": 350,
                    "response_format": {"type": "json_object"},
                },
            )

        data = resp.json()
        if "error" in data:
            raise ValueError(data["error"].get("message", "API error"))

        parsed   = json.loads(data["choices"][0]["message"]["content"])
        score    = float(parsed.get("overall_score", 0.5))
        flags    = parsed.get("flags", [])
        analysis = parsed.get("analysis", "")

        return ServiceResult(score=round(score, 3), flags=flags, detail=f"Vision: {analysis}")

    except Exception:
        return ServiceResult(score=0.5, flags=[], detail="")
