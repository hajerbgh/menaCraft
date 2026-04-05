# 🛡️ VerifAI — Détection de Fake News & Deepfakes

> Projet développé pour le hackathon **Deep Think IT**
> Plateforme de vérification de contenu en temps réel pour la région MENA

---

## 🎯 Problème adressé

Avec l'explosion des contenus générés par IA, il est devenu impossible de distinguer à l'œil nu :
- Une image ou vidéo réelle d'un deepfake
- Une vraie information d'une fake news
- Une image utilisée dans son contexte d'une image détournée

VerifAI est une **couche de confiance** au-dessus des réseaux sociaux, analysant automatiquement tout contenu suspect.

---

## ✅ Fonctionnalités couvertes (3 axes du sujet)

### Axe 1 — Authenticité du contenu
- Détection deepfake via **Hive AI** (`/api/v2/task/sync/deepfake`)
- Détection image générée par IA via **Hive AI** (`/api/v2/task/sync/ai_generated_image_detection`)
- Analyse visuelle des artefacts IA via **Groq Vision** (LLaMA 3.2-11B)
- Analyse miniature YouTube pour les vidéos deepfake

### Axe 2 — Cohérence contextuelle
- Vérification cohérence image/texte via **Groq Vision LLM**
- **Reverse Image Search** via SerpAPI (Google Lens) — détecte les images réutilisées hors contexte
- Détection de légendes trompeuses sur visuels authentiques

### Axe 3 — Crédibilité de la source
- Whitelist/blacklist de domaines (Reuters, BBC, Aljazeera… vs `.tk`, `.ml`...)
- Vérification âge du domaine via WHOIS
- Détection comptes bots (heuristiques + LLM)
- Analyse style rédactionnel via **Groq LLaMA 3.3-70B**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                  Clients VerifAI                │
├──────────────┬──────────────┬───────────────────┤
│   Chrome     │  React Native│  Page Démo HTML   │
│  Extension   │  Mobile App  │  (jury/demo)      │
└──────────────┴──────┬───────┴───────────────────┘
                       │ HTTP POST /api/v1/analyze
                       ▼
┌─────────────────────────────────────────────────┐
│         FastAPI Backend (port 8000)             │
│  POST /api/v1/analyze                           │
│  GET  /health                                   │
└──────┬────────┬────────┬────────┬───────────────┘
       │        │        │        │
       ▼        ▼        ▼        ▼
  ┌────────┐ ┌──────┐ ┌────────┐ ┌───────────┐
  │  Hive  │ │Groq  │ │SerpAPI │ │   WHOIS   │
  │AI API  │ │Vision│ │Reverse │ │  Domain   │
  │deepfake│ │ LLM  │ │ Image  │ │  Check    │
  └────────┘ └──────┘ └────────┘ └───────────┘
```

### Scoring pondéré par type de contenu

| Type | Deepfake | Vision | Contexte | Contenu | Source |
|------|----------|--------|----------|---------|--------|
| Image | 45% | 25% | 15% | 10% | 5% |
| Vidéo | 60% | 20% | — | 10% | 10% |
| Mixte | 30% | 20% | 15% | 25% | 10% |
| Texte | — | — | — | 65% | 35% |

**Seuils de verdict :**
- `score ≥ 0.70` → 🟢 **Fiable**
- `0.40 ≤ score < 0.70` → 🟠 **Douteux**
- `score < 0.40` → 🔴 **Fake**

---

## 🚀 Lancement rapide

### Prérequis
- Python 3.10+
- Node.js 18+ (mobile React Native)
- Flutter 3.0+ (mobile Flutter)

### 1. Backend

```bash
cd backend
pip install -r requirements.txt

# Configurer les clés API
cp .env.example .env
# Éditer .env avec vos clés

uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Page démo (jury)

```bash
# Ouvrir directement dans Chrome
# Windows : double-cliquer sur demo/index.html
# Mac/Linux :
open demo/index.html
```

### 3. Extension Chrome

1. Ouvrir `chrome://extensions/`
2. Activer **Mode développeur**
3. Cliquer **Charger l'extension non empaquetée** → sélectionner le dossier `extension/`
4. Naviguer sur Twitter/X, Facebook ou Instagram

### 4. Mobile React Native

```bash
cd mobile
npm install
npx expo start
```

### 5. Mobile Flutter

```bash
cd mobile_flutter
flutter pub get
flutter run
```

---

## 🔑 Configuration `.env`

Créer le fichier `backend/.env` :

```env
GROQ_API_KEY=your_groq_api_key
HIVE_API_KEY=your_hive_api_key
SERP_API_KEY=your_serp_api_key
REPLICATE_API_TOKEN=
```

### Obtenir les clés gratuitement

| Service | URL | Usage dans VerifAI |
|---------|-----|--------------------|
| Groq | [console.groq.com](https://console.groq.com) | LLaMA 3.3-70B analyse texte + Vision |
| Hive AI | [console.thehive.ai](https://console.thehive.ai) | Deepfake + image IA detection |
| SerpAPI | [serpapi.com](https://serpapi.com) | Reverse image search (100 req/mois gratuit) |

---

## 📁 Structure du projet

```
verifai/
├── backend/                         # FastAPI
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py               # Pydantic models
│   ├── routers/
│   │   ├── analyze.py               # POST /api/v1/analyze
│   │   └── health.py
│   └── services/
│       ├── deepfake_service.py      # Hive AI deepfake + AI-gen detection
│       ├── clip_service.py          # Groq Vision cohérence image/texte
│       ├── groq_service.py          # LLaMA analyse textuelle fake news
│       ├── source_service.py        # Source credibility
│       ├── reverse_image_service.py # SerpAPI reverse image search
│       └── video_service.py         # YouTube miniature + vidéo deepfake
├── demo/
│   └── index.html                   # Page démo standalone pour le jury
├── extension/                       # Chrome Extension Manifest V3
│   ├── manifest.json
│   ├── content/
│   │   ├── observer.js              # Auto-scan et badge injection
│   │   └── badge.css
│   ├── popup/
│   │   ├── popup.html
│   │   └── popup.js
│   └── background/
│       └── service_worker.js
├── mobile/                          # React Native (Expo)
│   ├── App.tsx
│   └── src/
│       ├── screens/                 # Analyze, Dashboard, History, Overlay
│       ├── services/                # API client, historique local
│       └── components/
└── mobile_flutter/                  # Flutter (alternative)
    ├── lib/
    │   ├── main.dart
    │   ├── screens/
    │   └── services/
    └── pubspec.yaml
```

---

## 🖥️ Exemple de réponse API

```json
{
  "verdict": "FAKE",
  "label": "Fake",
  "score": 0.23,
  "confidence": "high",
  "content_type": "mixed",
  "flags": [
    "Deepfake détecté (87% confiance Hive)",
    "Image générée par IA (91% confiance Hive)",
    "Source suspecte — domaine .tk",
    "Compte bot détecté (chiffres en fin de nom)"
  ],
  "explanation": "Hive: 87% suspect | Vision: artefacts IA | Source .tk blacklistée",
  "service_scores": {
    "deepfake": 0.12,
    "vision": 0.18,
    "reverse": 0.35,
    "content": 0.41,
    "source": 0.20
  }
}
```

---

## 🌍 Plateformes supportées

**Extension Chrome :** Twitter/X · Facebook · Instagram

**Mobile (share intent) :** WhatsApp · Facebook · Telegram · TikTok

**Langues :** Français · Arabe · Anglais

---

*VerifAI — Because truth matters.*
