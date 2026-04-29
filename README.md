# TapX — Roue de la fortune post-avis Google

SaaS gratuit pour commerçants : une carte NFC redirige le client vers Google Reviews, puis déclenche une roue de la fortune avec un lot à gagner envoyé par email.

## Stack

| Couche | Technologie |
|--------|-------------|
| Front  | React 18 + Vite + TypeScript + Tailwind + react-router-dom + react-i18next + Zustand |
| Back   | Node.js + Express + TypeScript + Prisma + PostgreSQL |
| Email  | Resend |
| Maps   | Google Places API |
| PWA    | vite-plugin-pwa |

## Prérequis

- Node.js ≥ 20
- npm ≥ 9
- Docker + Docker Compose (pour PostgreSQL)
- Un compte Resend (gratuit) → clé API `RESEND_API_KEY`
- Une clé Google Places API → `GOOGLE_PLACES_API_KEY`

## Installation

### 1. Cloner et installer les dépendances

```bash
git clone <repo>
cd tapx
npm install
```

### 2. Variables d'environnement

```bash
# Copier les fichiers d'exemple
cp .env.example apps/api/.env
cp .env.example apps/web/.env

# Editer apps/api/.env  → remplir DATABASE_URL, JWT_SECRET, RESEND_API_KEY, GOOGLE_PLACES_API_KEY
# Editer apps/web/.env  → remplir VITE_API_URL (ex: http://localhost:4000)
```

### 3. Démarrer PostgreSQL

```bash
docker compose up -d
```

### 4. Migrations Prisma + Seed

```bash
npm run db:migrate
npm run db:seed
```

Le seed crée un compte démo :
- **Email** : `demo@tapx.io`
- **Mot de passe** : `Demo1234!`

### 5. Lancer en développement

```bash
npm run dev
```

- API  → http://localhost:4000
- Web  → http://localhost:5173

## Architecture

```
tapx/
├── apps/
│   ├── api/                  # Express + Prisma
│   │   ├── prisma/           # Schema + seed
│   │   └── src/
│   │       ├── routes/       # auth, tapx, wheel, clients, account, public
│   │       ├── services/     # email (Resend), google
│   │       ├── middleware/   # auth JWT, errorHandler
│   │       └── utils/        # jwt helpers, spin algorithm
│   └── web/                  # React PWA
│       └── src/
│           ├── pages/        # Login, Signup, Dashboard, Play…
│           ├── components/   # WheelCanvas, UI atoms
│           ├── store/        # Zustand stores
│           ├── locales/      # fr.json, en.json
│           └── lib/          # api client axios
├── packages/
│   └── shared/               # Types TypeScript partagés
├── billing/                  # [FUTUR] Intégration Stripe — vide intentionnellement
└── docker-compose.yml
```

## Flux utilisateur

1. Commerçant inscrit → configure sa roue (lots, couleurs, logo, Google Place ID)
2. Crée une carte TapX (ID unique)
3. Client tape la carte NFC → `GET /public/redirect/:tapxId` → page Google Reviews
4. Après l'avis, le client scanne à nouveau → `GET /play/:tapxId` sur la PWA
5. Il entre email + téléphone → `POST /public/spin/:tapxId`
6. Le back tire un lot pondéré, enregistre le client, envoie le voucher par email
7. Le commerçant voit ses participants dans l'onglet "Clients"

## Variables d'environnement complètes

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | URL PostgreSQL Prisma |
| `JWT_SECRET` | Secret pour signer les JWT (≥ 32 chars) |
| `PORT` | Port API (défaut : 4000) |
| `RESEND_API_KEY` | Clé Resend pour envoi emails |
| `EMAIL_FROM` | Adresse expéditeur |
| `GOOGLE_PLACES_API_KEY` | Clé Google Places API |
| `VITE_API_URL` | URL de l'API côté front |

## Commandes utiles

```bash
npm run db:studio   # Prisma Studio (interface DB visuelle)
npm run build       # Build production complet
```

## Billing (futur)

Le dossier `/billing` est intentionnellement vide et prévu pour l'intégration Stripe (plans payants, limites de clients, etc.).
