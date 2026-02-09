#!/bin/bash

echo "🚀 Démarrage de Tohanasa - Backend Django"
echo "=========================================="

# Vérifier si le venv existe
if [ ! -d "venv" ]; then
    echo "⚠️  Environnement virtuel non trouvé. Création..."
    python3 -m venv venv
fi

# Activer l'environnement virtuel
source venv/bin/activate

# Vérifier si les dépendances sont installées
if ! python -c "import django" 2>/dev/null; then
    echo "📦 Installation des dépendances..."
    pip install -r requirements.txt
fi

# Vérifier si la base de données existe
if [ ! -f "db.sqlite3" ]; then
    echo "🗄️  Création de la base de données..."
    python manage.py migrate
fi

echo ""
echo "✅ Backend prêt !"
echo "📍 URL: http://127.0.0.1:8000/"
echo "🔧 Admin: http://127.0.0.1:8000/admin/"
echo ""
echo "▶️  Démarrage du serveur..."
echo ""

python manage.py runserver
