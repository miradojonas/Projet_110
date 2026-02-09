from google import genai
import os
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

client = None
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)

# Fonction qui envoie un message à Gemini
def ask_gemini(message):
    if not GEMINI_API_KEY or not client:
        return "Clé API Gemini manquante côté serveur. Configure GEMINI_API_KEY."
    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=message
        )
        
        # Vérifie et extrait le texte de la réponse
        if response and response.text:
            return response.text
        else:
            return "Je n'ai pas pu générer de réponse."
    except Exception as e:
        print("Erreur Gemini :", e)
        return "Une erreur est survenue lors de la génération de la réponse."

# Vue Django du chatbot
@csrf_exempt  # ❗ Utile pour tests avec React sans token CSRF
def chatbot(request):
    if request.method == 'POST':
        message = request.POST.get('message')
        if not message:
            return JsonResponse({'error': 'Aucun message reçu'}, status=400)

        response_text = ask_gemini(message)
        return JsonResponse({'message': message, 'response': response_text})

    return JsonResponse({'error': 'Méthode non autorisée'}, status=405)
