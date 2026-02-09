#!/bin/bash

echo "🚀 Démarrage de Tohanasa - Frontend React"
echo "=========================================="

cd frontend

# Vérifier si node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances npm..."
    npm install
fi

echo ""
echo "✅ Frontend prêt !"
echo "📍 URL: http://localhost:3000/"
echo ""
echo "▶️  Démarrage du serveur de développement..."
echo ""

npm start
