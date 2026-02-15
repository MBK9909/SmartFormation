# Projet0 — Plateforme de formation (Node/Express/Prisma + React)

Monorepo avec :

- Un backend Node.js/Express exposant une API REST sous `/api`
- Un frontend React (Create React App) consommant cette API

## Structure

```
Projet0/
  backend/                 # API Express + Prisma (PostgreSQL)
  frontend/                # React (CRA)
  server.js                # Petit serveur Express "Backend fonctionne" (séparé du backend/)
  README.md
```

Notes :

- Le serveur API principal est démarré via `backend/server.js` (scripts du `backend/package.json`).
- Le `server.js` à la racine lance un Express minimal sur le port 5000 (route `/`). Il ne monte pas l’API `/api/*`.

## Stack

### Backend

- Node.js + Express
- Prisma ORM + PostgreSQL
- JWT (`jsonwebtoken`) + `bcrypt`
- `cors`, `dotenv`

### Frontend

- React 18
- React Router v6
- Axios (interceptors : ajout du Bearer token + redirect `/login` sur 401)

## Démarrage

### Prérequis

- Node.js `>=16`
- Une base PostgreSQL accessible (local ou Neon)

### 1) Backend

```bash
cd backend
npm install
```

Créer `.env` à partir de `backend/.env.example` et renseigner au minimum `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`.

Migrations + génération Prisma :

```bash
npm run migrate
```

Seed (comptes et contenus de démo) :

```bash
npm run seed
```

Démarrer l’API :

```bash
npm run dev
```

Par défaut : `http://localhost:5000`.

### 2) Frontend

```bash
cd frontend
npm install
```

Créer `.env` à partir de `frontend/.env.example`.

```bash
npm start
```

Par défaut : `http://localhost:3000`.

## Variables d’environnement

### Backend (backend/.env.example)

- `DATABASE_URL` : chaîne PostgreSQL utilisée à l’exécution
- `DIRECT_URL` : chaîne PostgreSQL “direct” (migrations)
- `PORT` : port (défaut 5000)
- `CLIENT_URL` : origine CORS autorisée (défaut `http://localhost:3000`)
- `JWT_SECRET`, `JWT_EXPIRE`
- `BCRYPT_ROUNDS`

### Frontend (frontend/.env.example)

- `REACT_APP_API_URL` (défaut côté code : `http://localhost:5000/api`)

## Comptes de test (seed)

Le seed crée notamment :

- Admin : `admin@example.com` / `Admin@12345`
- Formateur : `formateur@example.com` / `Formateur@12345`
- Techniciens : `technicien1@example.com` / `Tech@12345`, `technicien2@example.com` / `Tech@12345`

## Backend — API

### Convention de réponse

La plupart des endpoints renvoient :

- `success: true|false`
- `data` (et parfois `message`)

En cas d’erreur, le middleware global répond :

```json
{ "success": false, "error": { "status": 400, "message": "..." } }
```

### Healthcheck

- `GET /api/health`

### Auth (`/api/auth`)

- `POST /api/auth/register` (validation email + mot de passe)
- `POST /api/auth/login`
- `GET /api/auth/me` (protégé)
- `PUT /api/auth/profile` (protégé)
- `PUT /api/auth/change-password` (protégé)

Auth JWT : header `Authorization: Bearer <token>`.

Rôles (Prisma enum) : `ADMIN`, `FORMATEUR`, `TECHNICIEN`.

### Formations (`/api/formations`)

- `POST /api/formations` (protégé, `ADMIN|FORMATEUR`)
- `GET /api/formations` (public)
  - Query : `published` (défaut `true`), `category`, `level`, `page` (défaut 1), `limit` (défaut 10)
  - Réponse : `data` + `pagination`
- `GET /api/formations/user/my-formations` (protégé)
- `GET /api/formations/:id` (public)
- `PUT /api/formations/:id` (protégé, `ADMIN|FORMATEUR`)
- `DELETE /api/formations/:id` (protégé, `ADMIN`)
- `POST /api/formations/:id/publish` (protégé, `ADMIN|FORMATEUR`)
- `POST /api/formations/:id/enroll` (protégé)

Comportement important : la création force `published: false` (brouillon) côté service.

### Modules (`/api/modules`)

- `POST /api/modules` (protégé, `ADMIN|FORMATEUR`)
- `GET /api/modules/formation/:formationId` (public)
- `GET /api/modules/:id` (public)
- `PUT /api/modules/:id` (protégé, `ADMIN|FORMATEUR`)
- `DELETE /api/modules/:id` (protégé, `ADMIN|FORMATEUR`)
- `POST /api/modules/:id/complete` (protégé) — body : `{ progressionId }`
- `GET /api/modules/progression/:formationId` (protégé)

### Quizzes (`/api/quizzes`)

- `POST /api/quizzes` (protégé, `ADMIN|FORMATEUR`)
- `GET /api/quizzes/module/:moduleId` (public)
- `GET /api/quizzes/:id` (public)
- `POST /api/quizzes/:id/questions` (protégé, `ADMIN|FORMATEUR`)
- `POST /api/quizzes/:id/submit` (protégé) — body : `{ answers, timeSpent }`
- `GET /api/quizzes/:id/results` (protégé)
- `GET /api/quizzes/:id/best-score` (protégé)

Le calcul de score compare `selectedOptionId` aux options `isCorrect` et additionne les `points` des questions.

### Stats & recommandations (`/api/stats`)

- `GET /api/stats/global` (protégé, `ADMIN`)
- `GET /api/stats/formations/:id` (protégé, `ADMIN|FORMATEUR`)
- `GET /api/stats/user/me` (protégé)
- `GET /api/stats/user/:id` (protégé, `ADMIN`)
- `POST /api/stats/recommendations/generate` (protégé, `ADMIN`)
- `GET /api/stats/recommendations/my` (protégé)
- `GET /api/stats/recommendations/:userId` (protégé, `ADMIN`)

## Prisma — Modèles (résumé)

Le schéma est dans `backend/prisma/schema.prisma`.

Principaux modèles :

- `User` (rôle : `UserRole`)
- `Formation` (champ `published`)
- `Module` (content texte + `videoUrl`)
- `Quiz` (statut : `QuizStatus`, `passingScore`, `timeLimit`)
- `Question` + `QuestionOption`
- `QuizResponse` + `UserAnswer`
- `Progression` + `ModuleProgress`
- `FormationStats`
- `Recommendation`

## Frontend — Navigation & pages

Entrée : `frontend/src/index.js` importe `App.jsx`.

Routes publiques :

- `/login`
- `/register`

Toutes les autres routes sont derrière `ProtectedRoute` (redirige vers `/login` si non authentifié) :

- `/formations` (catalogue)
- `/formations/:id` (détail)
- `/modules/:moduleId` (détail module)
- `/quizzes/:quizId` (quiz)
- `/my-formations` (inscriptions / progression)
- `/dashboard` (stats + recommandations)
- `/creator` (réservé `ADMIN|FORMATEUR`)

## Points à connaître (fidèles au code actuel)

- Le frontend stocke `token` + `user` dans `localStorage`.
- Axios supprime ces valeurs et force `window.location.href = '/login'` si l’API répond 401.
- Des endpoints sont publics côté API (ex: lecture formation/module/quiz), même si les pages UI correspondantes sont protégées côté frontend.
- Recommandations : le backend sérialise les recommandations en JSON via `JSON.stringify(...)` dans `Recommendation.recommendedModules`, alors que Prisma déclare ce champ en `String[]`.
