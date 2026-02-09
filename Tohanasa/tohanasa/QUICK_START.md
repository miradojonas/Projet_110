# 🎯 Guide de démarrage rapide

## Méthode 1 : Scripts automatiques (recommandé)

### Backend
```bash
./run_backend.sh
```

### Frontend (nouveau terminal)
```bash
./run_frontend.sh
```

## Méthode 2 : Commandes manuelles

### Backend
```bash
source venv/bin/activate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm start
```

## URLs

- **Backend API**: http://127.0.0.1:8000/
- **Admin Django**: http://127.0.0.1:8000/admin/
- **Frontend**: http://localhost:3000/

## Problèmes courants

### "Module not found"
```bash
source venv/bin/activate
pip install -r requirements.txt
```

### "npm: command not found"
Installer Node.js depuis https://nodejs.org/

### Port déjà utilisé
```bash
# Backend (utiliser un autre port)
python manage.py runserver 8001

# Frontend (utiliser un autre port)
PORT=3001 npm start
```

## Créer un superutilisateur

```bash
source venv/bin/activate
python manage.py createsuperuser
```

## Réinitialiser la base de données

```bash
rm db.sqlite3
python manage.py migrate
```
