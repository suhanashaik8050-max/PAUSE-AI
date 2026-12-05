PAUSE AI — QUICK START (Windows)

1. Extract this ZIP.
2. Open the extracted PAUSE_AI_FINAL folder in VS Code.
3. Open Terminal > New Terminal.
4. Create a virtual environment:
   py -3.11 -m venv .venv
5. Activate it:
   .\.venv\Scripts\Activate.ps1
   If PowerShell blocks activation, run:
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\.venv\Scripts\Activate.ps1
6. Install packages:
   python -m pip install -r requirements.txt
7. Create your .env file:
   Copy-Item .env.example .env
8. Open .env and replace PASTE_YOUR_GEMINI_API_KEY_HERE with your own Google AI Studio API key.
   Keep the key private. Do not upload .env to GitHub or share it.
9. Run:
   python app.py
10. Open:
   http://127.0.0.1:5000

Important:
- Keep the terminal open while using the app.
- Internet access and a valid Gemini API key are required for AI analysis.
- This project does not include your private API key.
