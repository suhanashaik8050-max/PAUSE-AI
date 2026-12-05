import os
import json
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024

SYSTEM_PROMPT = """
You are PAUSE AI, a scam-manipulation detection assistant.
Analyze the supplied message or call transcript for social-engineering and scam tactics.
Look for urgency, threats, impersonation, digital arrest/fake police tactics,
requests for OTP/PIN/passwords, payment/UPI/crypto/gift cards, remote-access requests,
secrecy, emotional pressure, suspicious links, and attempts to isolate the victim.
Return ONLY valid JSON with this exact shape:
{
 "risk_level": "Low|Medium|High|Critical",
 "risk_score": 0,
 "summary": "short plain-language assessment",
 "red_flags": [{"title":"...", "evidence":"exact phrase or paraphrase", "why_it_matters":"..."}],
 "recommended_actions": ["..."],
 "safe_reply": "A short response the user can send, or 'Do not reply.'"
}
Be cautious and do not claim certainty if evidence is limited. Never ask for personal credentials.
If the content appears safe, say so while advising normal caution.
"""

def analyze_with_gemini(message):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None, "Gemini API key is missing. Add GEMINI_API_KEY to your .env file."
    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=SYSTEM_PROMPT + "\n\nAnalyze this content:\n" + message
        )
        raw = (response.text or "").strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
            if raw.lower().startswith("json"):
                raw = raw[4:].strip()
        result = json.loads(raw)
        required = {"risk_level", "risk_score", "summary", "red_flags", "recommended_actions", "safe_reply"}
        if not required.issubset(result):
            return None, "The AI response was incomplete. Please try again."
        result["risk_score"] = max(0, min(100, int(result["risk_score"])))
        return result, None
    except Exception as exc:
        return None, f"Analysis failed: {str(exc)}"

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if len(message) < 8:
        return jsonify({"error": "Paste a message or transcript with at least 8 characters."}), 400
    if len(message) > 12000:
        return jsonify({"error": "Please keep the text under 12,000 characters."}), 400
    result, error = analyze_with_gemini(message)
    if error:
        return jsonify({"error": error}), 503
    return jsonify(result)

@app.get("/health")
def health():
    return jsonify({"status": "ok", "app": "PAUSE AI"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=True)
