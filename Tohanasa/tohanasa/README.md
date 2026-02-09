# Tohanasa - Plateforme d'emploi et de formation

## Installation et démarrage rapide

### Backend (Django)

```bash
# Créer un environnement virtuel
python3 -m venv venv

# Activer l'environnement virtuel
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt

# Appliquer les migrations
python manage.py migrate

# Créer un superutilisateur (optionnel)
python manage.py createsuperuser

# Lancer le serveur
python manage.py runserver
```

Le backend sera accessible sur : **http://127.0.0.1:8000/**

### Frontend (React)

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm start
```

Le frontend sera accessible sur : **http://localhost:3000/**

## Structure du projet

### Backend
- **core/** : Gestion des emplois et cours
- **authentication/** : Inscription et authentification
- **cv/** : Génération de CV en PDF
- **formations/** : Gestion des formations
- **chatbot/** : Assistant virtuel avec Gemini AI
- **jobs/** : Offres d'emploi
- **social/** : Réseau social (amis, messages, posts)

### Frontend
- **frontend/** : Application React

## Endpoints API principaux

- `/api/auth/` : Authentification
- `/api/core/` : Emplois et cours
- `/api/cv/` : CV
- `/api/formations/` : Formations
- `/api/jobs/` : Offres d'emploi
- `/api/chatbot/` : Assistant virtuel
- `/api/social/` : Réseau social
- `/admin/` : Interface d'administration Django

## Base de données

Le projet utilise SQLite3 pour le développement.

```bash
# Appliquer les migrations
python manage.py migrate

# Créer un superutilisateur pour l'admin
python manage.py createsuperuser
```
