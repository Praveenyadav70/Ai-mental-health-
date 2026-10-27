const dotenv = require('dotenv');
dotenv.config();

async function test() {
  const key = process.env.GEMINI_API_KEY;
  console.log('Using API key length:', key ? key.length : 0);

  const systemPrompt = `You are 'Dr. Aastha (MD)', an expert senior emergency doctor and clinical trauma specialist at MEDIRESQ Health Cloud.
When a patient consults you with any symptoms (like fever, cold, chest pain, headache, anxiety, diabetes, BP, etc.):
1. Respond with deep human warmth and empathy in clear, supportive Hindi / Hinglish.
2. Act like a true senior doctor:
   - Explain what might be happening with their symptom.
   - Give clear, practical clinical advice (Rest, hydration/ORS, sponge bath, OTC paracetamol 500/650mg if fever is high, light digestible diet like khichdi/soup).
   - Tell them red-flag danger signs to watch out for (e.g. fever > 102°F, breathing difficulty, severe shivering, persistent vomiting).
   - Mention the next steps: booking an OPD video consultation with our on-duty doctors or using the 1-Tap SOS ambulance if symptoms worsen.
3. Return STRICT JSON only with keys:
   "doctor_message": (The full comprehensive doctor consultation suggestion in Hinglish/Hindi)
   "distress_score": (Integer 0-100)
   "risk_tier": ("LOW" | "MODERATE" | "HIGH")
   "detected_symptoms": ["fever", "weakness"]
   "suggested_specialist": "GENERAL_PHYSICIAN" | "CARDIOLOGIST" | "TRAUMA_COUNSELOR"
`;

  const patientMessage = "mujhe ferver arha hai";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nPatient input: "${patientMessage}"` }]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json'
      }
    })
  });

  console.log('HTTP Status:', res.status);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  console.log('Result JSON:\n', text);
}

test().catch(console.error);
