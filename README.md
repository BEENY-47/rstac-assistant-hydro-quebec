# RSTAC Assistant

Système de gestion de projets de raccordement électrique avec IA conversationnelle.

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 14 · React · TypeScript · Tailwind CSS |
| Backend | NestJS · Node.js |
| Base de données | PostgreSQL 16 |
| IA | Anthropic Claude (claude-sonnet-4-20250514) |
| Auth | JWT (Microsoft Entra ID prévu) |

## Démarrage rapide

### Prérequis
- Node.js 18+
- Docker (recommandé) ou PostgreSQL 16 installé

### Installation

```bash
# Cloner et entrer dans le dossier
cd rstac

# Lancer le script de setup (Mac/Linux/Git Bash)
chmod +x setup.sh
./setup.sh
```

### Configuration

Le script crée `backend/.env` à partir de `backend/.env.example`. Éditer `backend/.env` :
```env
ANTHROPIC_API_KEY=sk-ant-...   # Votre clé Anthropic
```

Sans clé d'IA, l'application démarre quand même : seuls le chat et la reformulation de notes ne répondent pas. Pour utiliser une autre IA (par exemple Azure OpenAI), seul `backend/src/ai/ai.service.ts` est à modifier.

Les données affichées en mode démo sont fictives (Client A, Client B, etc.).

### Démarrer

Terminal 1 — Backend :
```bash
cd backend
npm run start:dev
```

Terminal 2 — Frontend :
```bash
cd frontend
npm run dev
```

Ouvrir http://localhost:3000/login, cliquer sur « Créer un compte », puis se connecter.

### URLs

| Service | URL |
|---------|-----|
| Application | http://localhost:3000 |
| API REST | http://localhost:3001/api |
| Documentation API | http://localhost:3001/api/docs |

## Structure du projet

```
rstac/
├── docker-compose.yml          # PostgreSQL
├── setup.sh                    # Script d'installation
├── frontend/                   # Next.js
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Tableau de bord principal
│   │   └── globals.css
│   ├── components/
│   │   ├── project/
│   │   │   └── ProjectDetail.tsx
│   │   └── chat/
│   │       └── ChatPanel.tsx
│   ├── lib/
│   │   ├── api.ts              # Client axios
│   │   └── store.ts            # Store Zustand
│   └── types/
│       └── index.ts
└── backend/                    # NestJS
    └── src/
        ├── main.ts
        ├── app.module.ts
        ├── auth/               # JWT auth
        ├── users/              # Utilisateurs
        ├── projects/           # Projets CRUD
        ├── notes/              # Notes + reformulation
        └── ai/                 # Assistant IA
```

## Fonctionnalités MVP

- [x] Tableau de bord avec statistiques
- [x] Liste des projets avec recherche et filtres
- [x] Fiche projet détaillée (7 onglets)
- [x] Notes avec reformulation automatique par IA
- [x] Chat IA permanent (assistant RSTAC)
- [x] Score de santé des projets
- [x] API REST documentée (Swagger)

## Prochaines étapes

- [ ] Intégration Microsoft Graph (Outlook, Teams, OneNote)
- [ ] Authentification Microsoft Entra ID
- [ ] Commandes vocales (Web Speech API)
- [ ] Rapports PDF automatiques
- [ ] Gestion des DCT complète
- [ ] Déploiement sur Azure App Service
