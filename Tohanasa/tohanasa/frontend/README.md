# Tohanasa - Frontend

Frontend React de la plateforme **Tohanasa** — une application d'aide à la recherche d'emploi, de formations et de réseautage professionnel.

## Fonctionnalités

- 🔐 **Authentification** — Inscription et connexion (JWT)
- 📋 **Dashboard** — Tableau de bord des formations
- 💼 **Offres d'emploi** — Recherche et publication d'offres
- 🎓 **Formations** — Catalogue de formations en ligne/présentiel
- 👥 **Réseau social** — Publications, amis, messagerie
- 📄 **Générateur de CV** — Création de CV en ligne
- 🤖 **Chatbot IA** — Assistant intelligent
- 📚 **Cours** — Liste de cours disponibles

## Prérequis

- Node.js 18+
- npm 9+

## Installation

```bash
# Cloner le repo
git clone <URL_DU_REPO>
cd tohanasa-frontend

# Installer les dépendances
npm install

# Configurer l'URL du backend
cp .env.example .env
# Modifier .env avec l'URL de votre API
```

## Configuration

Créer un fichier `.env` à la racine :

```env
REACT_APP_API_URL=https://miradojonas.pythonanywhere.com
```

> L'URL par défaut (si `.env` est absent) pointe vers `https://miradojonas.pythonanywhere.com`

## Lancement

```bash
# Mode développement
npm start
# → http://localhost:3000

# Build de production
npm run build
```

## Structure du projet

```
src/
├── config.js              # Configuration API (URL backend)
├── App.js                 # Routes principales
├── index.js               # Point d'entrée
├── components/
│   ├── AuthForm/          # Connexion / Inscription
│   ├── Chatbot/           # Chatbot IA
│   ├── CourseList/         # Liste des cours
│   ├── Dashboard/         # Tableau de bord formations
│   ├── FormationForm/     # Formations (CRUD)
│   ├── Home/              # Page d'accueil
│   ├── Navbar/            # Barre de navigation
│   ├── SocialNetwork/     # Réseau social & messagerie
│   ├── cv/                # Générateur de CV
│   └── job/               # Offres d'emploi
├── static/                # CSS et JS statiques
└── styles/                # Styles globaux
```

## Backend

Le backend Django est déployé sur PythonAnywhere :
`https://miradojonas.pythonanywhere.com`

## Technologies

- React 19
- React Router 7
- Axios
- Bootstrap 5
- Lucide React / React Icons
