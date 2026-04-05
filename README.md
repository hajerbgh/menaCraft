# VerifAI

\# VerifAI — Résumé technique



\## Architecture

FastAPI backend → 6 services IA en parallèle (`asyncio.gather`) → réponse unifiée avec scoring pondéré.



\## Les 6 services



| Service                | Technologie                    | Ce qu'il détecte                                      |

|------------------------|--------------------------------|-------------------------------------------------------|

| deepfake\_service        | Hive AI (2 endpoints)          | Deepfake + image générée par IA                      |

| clip\_service            | Groq Vision llama-3.2-11b      | Artefacts IA visuels + cohérence image/texte        |

| groq\_service            | Groq llama-3.3-70b             | Manipulation textuelle, fake news, propagande       |

| source\_service          | WHOIS + whitelist/blacklist    | Crédibilité du domaine, bots, style rédactionnel    |

| reverse\_image\_service   | SerpAPI Google Lens            | Image réutilisée hors contexte                       |

| video\_service           | Hive + Groq Vision + miniature YouTube | Deepfake vidéo                              |



\## Scoring pondéré

\- Vidéo → Hive 60%  

\- Image seule → Hive 45%, Vision 25%  

\- Texte pur → Groq 65%, Source 35%  

\- Services neutres (score=0.5) → exclus de la moyenne



\## Seuils de verdict

\- ≥ 0.70 → Fiable  

\- 0.40 – 0.70 → Douteux  

\- < 0.40 → Fake



\## Clients

\- Chrome Extension MV3 → badge injecté sur Twitter/X, Facebook, Instagram  

\- Page démo HTML standalone → 6 presets jury, breakdown engines en temps réel  

\- Mobile React Native (Expo) + Flutter → pipeline commun, support vidéo URL + image picker



\## Questions fréquentes

\*\*Pourquoi Hive et pas juste Groq ?\*\*  

> Groq est un LLM textuel. Pour détecter une image IA, il faut un modèle entraîné sur des datasets de deepfakes (Hive).



\*\*Comment détecter une vidéo deepfake ?\*\*  

> Extraction de la miniature YouTube et analyse avec Hive + Groq Vision.



\*\*C'est quoi le reverse image search ?\*\*  

> SerpAPI Google Lens cherche où l'image est apparue. Si l'image et le texte ne correspondent pas → flag.



\*\*Pourquoi des faux positifs au début ?\*\*  

> Correction des prompts : ne signaler que les vrais artefacts (doigts fusionnés, symétrie irréelle, contours fondus).



\*\*Comment gérer si un service tombe ?\*\*  

> Try/except → score=0.5. Services neutres sont exclus de la moyenne pondérée.

