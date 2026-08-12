import os
import json
import urllib.request

def analyze_logs(logs: str) -> dict:
    try:
        key = os.getenv("GEMINI_API_KEY")
        if not key:
            raise ValueError("GEMINI_API_KEY not set")

        prompt = f"""You are a DevOps AI assistant. Analyze these CI/CD pipeline logs and respond ONLY with valid JSON:
{{
  "error_type": "string",
  "explanation": "string",
  "fix": "string",
  "confidence": number,
  "severity": "low/medium/high/critical",
  "category": "dependency/code/environment/network/auth/config/test"
}}

Logs:
{logs}"""

        data = json.dumps({
            "contents": [{"parts": [{"text": prompt}]}]
        }).encode()

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={key}"
        req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})

        with urllib.request.urlopen(req) as resp:
            result = json.loads(resp.read())
            text = result["candidates"][0]["content"]["parts"][0]["text"]
            text = text.strip().replace("```json", "").replace("```", "").strip()
            return json.loads(text)

    except json.JSONDecodeError:
        return {
            "error_type": "Parse Error",
            "explanation": "AI response could not be parsed",
            "fix": "Please try again",
            "confidence": 0,
            "severity": "low",
            "category": "unknown"
        }
    except Exception as e:
        return {
            "error_type": "AI Service Error",
            "explanation": str(e),
            "fix": "Check your Gemini API key at aistudio.google.com",
            "confidence": 0,
            "severity": "low",
            "category": "unknown"
        }

def chat_with_ai(question: str, context: str = "") -> str:
    try:
        key = os.getenv("GEMINI_API_KEY")
        if not key:
            raise ValueError("GEMINI_API_KEY not set")

        prompt = question
        if context:
            prompt = f"Context: {context}\n\nQuestion: {question}"

        data = json.dumps({
            "contents": [{"parts": [{"text": prompt}]}]
        }).encode()

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={key}"
        req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})

        with urllib.request.urlopen(req) as resp:
            result = json.loads(resp.read())
            return result["candidates"][0]["content"]["parts"][0]["text"]

    except Exception as e:
        return f"AI error: {str(e)}"
