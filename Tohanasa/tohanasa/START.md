# 🚀 Démarrage rapide - Tohanasa

## Installation

### 1. Backend Django

```bash
# Créer et activer l'environnement virtuel
python3 -m venv venv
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

### 2. Frontend React (dans un nouveau terminal)

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer l'application
npm start
```

Le frontend sera accessible sur : **http://localhost:3000/**

## Accès rapide

- **Backend API** : http://127.0.0.1:8000/
- **Admin Django** : http://127.0.0.1:8000/admin/
- **Frontend React** : http://localhost:3000/

## Modules disponibles

- ✅ Authentification (inscription/connexion)
- ✅ Gestion des emplois et cours
- ✅ Génération de CV en PDF
- ✅ Formations
- ✅ Offres d'emploi
- ✅ Chatbot IA (Gemini)
- ✅ Réseau social

## Notes

- La base de données SQLite3 est déjà créée (`db.sqlite3`)
- Le frontend est configuré pour communiquer avec le backend local
- CORS est configuré pour permettre la communication entre frontend et backend
