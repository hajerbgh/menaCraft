import httpx, os, json
from models.schemas import AnalyzeRequest, ServiceResult

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"

SYSTEM_PROMPT = """Tu es VerifAI, expert en détection de désinformation et de contenus IA pour la région MENA.
Tu analyses du contenu et tu détectes:
1. Manipulation linguistique: urgence artificielle, peur, sensationnalisme, propagande
2. Incohérences temporelles: événement récent illustré par une image/vidéo ancienne ou hors-contexte
3. Claims factuels invérifiables, exagérés ou contredisant des faits établis
4. Contenus générés par IA: texte trop lisse, absence de sources, style non-naturel
5. Légendes trompeuses sur des visuels authentiques

RÈGLE CRITIQUE sur les flags:
- Les flags doivent être UNIQUEMENT des signaux de MANIPULATION ou DÉSINFORMATION actionnables
- JAMAIS inclure: "contenu personnel", "appel à l'aide", "post anodin", "information spécifique" → ce sont des descripteurs neutres
- Si credibility_score > 0.70 → flags = [] ou maximum 1 flag très précis
- Un post sur un animal, une personne disparue, un événement personnel → credibility_score >= 0.75 sauf preuve concrète de manipulation

Réponds UNIQUEMENT en JSON valide:
{
  "credibility_score": <float 0.0=fake 1.0=fiable>,
  "manipulation_type": <"none"|"emotional"|"context_reuse"|"fabricated"|"misleading_caption"|"ai_generated">,
  "flags": [<max 3 signaux de MANIPULATION précis — [] si contenu innocent>],
  "explanation": "<explication en 1-2 phrases dans la langue du contenu>",
  "jury_note": "<détection technique en français pour le jury>"
}"""

async def analyze_context(req: AnalyzeRequest) -> ServiceResult:
    if not GROQ_API_KEY:
        return ServiceResult(score=0.5, flags=["Groq: clé absente"], detail="Indéterminé")

    parts = []
    if req.text:
        parts.append(f"TEXTE DU POST: {req.text[:1000]}")
    if req.source_url:
        parts.append(f"URL SOURCE: {req.source_url}")
    if req.account_name:
        parts.append(f"COMPTE: @{req.account_name} sur {req.platform or 'réseau social'}")
    if req.image_url:
        parts.append(f"IMAGE URL: {req.image_url}")
    if req.lang:
        parts.append(f"LANGUE DÉTECTÉE: {req.lang}")

    parts.append("""
INSTRUCTIONS D'ANALYSE:
- Si le texte contient des mots comme "urgent", "breaking", "choc", "عاجل", "هام" → signal fort
- Si l'URL contient des TLDs suspects (.tk, .ml, .ga) → signal fort  
- Si le compte a des chiffres à la fin ou des mots comme "truth", "real" → signal bot
- Si le texte parle d'un événement récent mais l'image semble ancienne → context_reuse
- Sois précis et factuel, pas général
""")

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user",   "content": "\n".join(parts)},
                    ],
                    "temperature": 0.1,
                    "max_tokens": 500,
                    "response_format": {"type": "json_object"},
                },
            )
        data = resp.json()
        if "error" in data:
            raise ValueError(data["error"].get("message", str(data["error"])))
        parsed = json.loads(data["choices"][0]["message"]["content"])

        score           = float(parsed.get("credibility_score", 0.5))
        flags           = parsed.get("flags", [])
        explanation     = parsed.get("explanation", "")
        jury_note       = parsed.get("jury_note", "")
        manipulation    = parsed.get("manipulation_type", "none")

        # Ajoute le type de manipulation aux flags si détecté
        if manipulation != "none":
            flags.insert(0, f"Type: {manipulation}")

        detail = explanation
        if jury_note:
            detail += f" [IA: {jury_note}]"

        return ServiceResult(score=score, flags=flags, detail=detail)

    except Exception as e:
        return ServiceResult(score=0.5, flags=[f"Groq error: {e}"], detail="Indéterminé")