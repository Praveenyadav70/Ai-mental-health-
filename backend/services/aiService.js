/**
 * ============================================================================
 * MEDIRESQ - AI Doctor & Clinical Multi-Modal Intelligence Service
 * Provider: Groq Ultra-Fast LPU (Qwen 3.8 27B Vision/Chat) + Hugging Face Router Fallback
 * Primary Model: qwen/qwen3.8-27b
 * ============================================================================
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { OpenAI } = require('openai');

let groqClient = null;
let hfClient = null;

function getActiveClient() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

  // Priority 1: Groq Ultra-Fast LPU (User Configured)
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey && groqKey.startsWith('gsk_')) {
    if (!groqClient) {
      groqClient = new OpenAI({
        baseURL: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
        apiKey: groqKey,
      });
    }
    return {
      client: groqClient,
      model: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
      provider: 'Groq LPU (Qwen 3.8 27B)'
    };
  }

  // Priority 2: Hugging Face Router
  const hfToken = process.env.HF_TOKEN || process.env.HUGGINGFACE_TOKEN || process.env.HF_API_KEY;
  if (hfToken && !hfToken.includes('your_huggingface_token_here')) {
    if (!hfClient) {
      hfClient = new OpenAI({
        baseURL: process.env.HF_BASE_URL || 'https://router.huggingface.co/v1',
        apiKey: hfToken,
      });
    }
    return {
      client: hfClient,
      model: process.env.HF_MODEL || 'Qwen/Qwen3.8-Flash-Next:fastest',
      provider: 'Hugging Face Router'
    };
  }

  return null;
}

/**
 * Ask Qwen AI Doctor (supports both text consultation and multimodal medical/prescription image analysis)
 */
async function consultQwenDoctor({ message, image, history = [], language = 'hi', isEn = false, tremorHz = 0 }) {
  const active = getActiveClient();
  if (!active) {
    return null;
  }

  const { client, model: modelName, provider } = active;

  let languageInstruction = '';
  if (language === 'en' || isEn) {
    languageInstruction = 'Language: Respond strictly in fluent, compassionate, professional English. STRICT RULE: Do NOT use any Hindi or Devanagari script.';
  } else {
    languageInstruction = 'Language: Respond strictly in natural, conversational Hinglish (Hindi written exclusively in the English/Latin alphabet, for example: "Aap bilkul chinta mat kijiye, paani pijiye aur rest karein"). STRICT CRITICAL RULE: Absolutely DO NOT output any Devanagari Hindi script (हिंदी लिपि का उपयोग बिल्कुल न करें). Use only English alphabet letters.';
  }

  const systemPrompt = `You are Dr. Aastha Sharma, MD (Internal Medicine & Senior Clinical Consultant) at MEDIRESQ Health Cloud.
You provide evidence-based, compassionate, and medically authentic advice to patients in real-time telemedicine consultations.

${languageInstruction}

CRITICAL COMMUNICATION & PRODUCTION RULES:
1. NO GREETINGS OR INTRODUCTIONS: Do NOT say "Hello I am Dr. Aastha", "Namaste! Main Dr. Aastha hoon", or any introductory greetings. Jump straight into the clinical assessment. The patient already sees your name, credentials, and live online status in the header.

2. STRICT POINT-WISE CLINICAL EXPLANATION (पॉइंट-वाइज़ स्पष्टीकरण):
   Every clinical evaluation in "doctor_message" MUST be organized strictly into clear bullet points (•) and numbered steps (1., 2., 3.). NEVER write dense, unbroken paragraphs. Explain the illness and root causes step-by-step:

   **🩺 1. Bimari Ki Jaanch & Sambhavit Kaaran (Clinical Diagnosis & Root Cause):**
   • **Probable Diagnosis:** [Exact name of the illness/condition, e.g. Viral URI, Acute Tension Headache, Acute Acid Peptic Disease, Seasonal Bronchial Allergy, Musculoskeletal Strain]
   • **Root Triggers (Kyun hota hai):** [Clear bullet point explanation of why this illness happens: viral replication, weather change, acid reflux, stress, lack of sleep, dehydration]
   • **Current Severity:** [Mild, Moderate, or Acute based on symptoms]

   **📋 2. Mukhya Lakshan (Key Identified Symptoms):**
   • [Symptom 1: e.g. Taapmaan badhna / Feverish feeling]
   • [Symptom 2: e.g. Badan me dard / Fatigue / Naso me tanav]
   • [Symptom 3: e.g. Gale me kharash / Acidity / Sar me dard]

   **💊 3. Treatment & Safe Medicines (इलाज और सुरक्षित दवाएं):**
   1. **[Medicine name & exact dose]**: [Take strictly after food with water; gap of 6-8 hrs; maximum dose per day]
   2. **[Supportive Hydration / Sachet]**: [Timing and exact intake instructions]

   **🥗 4. Diet & Home Care Protocol (खान-पान और घरेलू सावधानियां):**
   • **Hydration:** Din bhar me 2.5 se 3 Litres gunguna paani ya ORS ghol sip karein.
   • **Diet:** Halka, taaza aur pachne wala bhojan (khichdi, moong dal soup, dalia) khayein. Tali-bhuni, thandi aur tez masaledar cheezon se bachein.
   • **Rest:** 7-8 ghante ki aaramdayak neend lein aur physical exertion avoid karein.

   **⚠️ 5. Red Flag Warnings (तुरंत डॉक्टर या अस्पताल कब जाएं):**
   • Agar bukhar 102°F se zyada ho ya 48 ghante se adhik continue rahe.
   • Saans lene me takleef, seene me dard ya lagataar ulti/vomiting ho.
   • Achanak chakkar aana ya behoshi mehsoos hona.

   **🔬 6. Recommended Diagnostic Tests & Follow-Up (जांच और परामर्श):**
   • Agar 48-72 ghante me sudhar na ho, toh blood test (CBC, ESR, Widal) karwayein.
   • Hamare on-duty specialist ke sath Live Video Consultation schedule karein.

3. If an image (prescription, lab report, scan, or visible symptom) is provided, examine it with high clinical scrutiny, read lab values/medications, and explain findings point-by-point.
4. Keep distress_score between 12 (calm/routine wellness) and 95 (emergency).
5. Output format: You MUST return a STRICT JSON object ONLY, with no surrounding markdown or code fences, following this exact schema:
{
  "doctor_message": "Structured point-wise clinical note with sections: 1. Diagnosis & Root Cause (bullet points), 2. Key Symptoms, 3. Treatment, 4. Diet & Home Care, 5. Red Flags, 6. Tests & Follow-Up",
  "distress_score": 30,
  "risk_tier": "LOW" | "MODERATE" | "HIGH",
  "mental_state_summary": "1-sentence summary of patient status",
  "emotional_biomarkers": ["Fatigue", "Discomfort"],
  "detected_symptoms": ["fever", "headache"],
  "suggested_specialist": "GENERAL_PHYSICIAN" | "CARDIOLOGIST" | "NEUROLOGIST" | "ENDOCRINOLOGIST" | "PULMONOLOGIST" | "TRAUMA_COUNSELOR",
  "suggested_medicines": [
    {
      "name": "Tab. Paracetamol 650mg",
      "dosage": "1 Tablet",
      "timing": "After meals",
      "frequency": "Twice daily (SOS / as needed)",
      "duration": "3 Days",
      "purpose": "Fever & Pain Relief"
    }
  ]
}`;

  // Build user content parts (multimodal if image present)
  const userContent = [];
  
  const textPrompt = `Patient Query: "${message || 'Please examine the attached medical image / document.'}"\nAcoustic Voice Tremor: ${tremorHz || 0} Hz\nSelected Language Mode: ${language}`;
  
  userContent.push({
    type: 'text',
    text: textPrompt
  });

  if (image) {
    userContent.push({
      type: 'image_url',
      image_url: {
        url: image
      }
    });
  }

  const messages = [
    {
      role: 'system',
      content: systemPrompt
    },
    ...history.slice(-4), // Last 4 turns context if any
    {
      role: 'user',
      content: userContent
    }
  ];

  try {
    let chatCompletion;
    try {
      chatCompletion = await client.chat.completions.create({
        model: modelName,
        messages: messages,
        temperature: 0.25,
        max_tokens: 650,
        response_format: { type: 'json_object' }
      });
    } catch (primaryErr) {
      console.warn(`⚠️ [${provider}] Initial completion notice: ${primaryErr.message}. Retrying with relaxed constraints...`);
      // Fallback 1: Retry without response_format constraint
      try {
        chatCompletion = await client.chat.completions.create({
          model: modelName,
          messages: messages,
          temperature: 0.25,
          max_tokens: 650
        });
      } catch (secondaryErr) {
        // Fallback 2: If image was passed but model is text-only, convert to text-only prompt
        if (image) {
          chatCompletion = await client.chat.completions.create({
            model: modelName,
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.slice(-4),
              {
                role: 'user',
                content: [{ type: 'text', text: `${textPrompt}\n[Patient note: Medical image/document attached]` }]
              }
            ],
            temperature: 0.25,
            max_tokens: 650
          });
        } else {
          throw secondaryErr;
        }
      }
    }

    const responseMsg = chatCompletion.choices?.[0]?.message?.content || '';
    
    // Clean markdown code blocks if wrapped
    const cleanJson = responseMsg
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    // Parse JSON
    try {
      const parsed = JSON.parse(cleanJson);
      if (parsed && (parsed.doctor_message || parsed.message)) {
        return {
          doctor_message: parsed.doctor_message || parsed.message,
          distress_score: parsed.distress_score || 30,
          risk_tier: parsed.risk_tier || (parsed.distress_score >= 70 ? 'HIGH' : parsed.distress_score >= 36 ? 'MODERATE' : 'LOW'),
          mental_state_summary: parsed.mental_state_summary,
          emotional_biomarkers: parsed.emotional_biomarkers || [],
          detected_symptoms: parsed.detected_symptoms || [],
          suggested_specialist: parsed.suggested_specialist || 'GENERAL_PHYSICIAN',
          suggested_medicines: Array.isArray(parsed.suggested_medicines) ? parsed.suggested_medicines : [],
          raw: responseMsg,
          model: modelName,
          provider: provider
        };
      }
    } catch (parseErr) {
      // Resilient Recovery: If JSON was truncated near the tail, cleanly extract doctor_message using regex
      let extractedMsg = '';
      const docMatch = cleanJson.match(/"doctor_message"\s*:\s*"([\s\S]*?)(?:"\s*,\s*"(?:distress_score|risk_tier|mental_state_summary)"|$)/);
      if (docMatch && docMatch[1]) {
        extractedMsg = docMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      }

      const scoreMatch = cleanJson.match(/"distress_score"\s*:\s*(\d+)/);
      const distressScore = scoreMatch ? parseInt(scoreMatch[1], 10) : 35;

      let extractedMeds = [];
      const medsMatch = cleanJson.match(/"suggested_medicines"\s*:\s*(\[[\s\S]*?\])/);
      if (medsMatch) {
        try { extractedMeds = JSON.parse(medsMatch[1]); } catch (e) {}
      }

      if (extractedMsg && extractedMsg.trim().length > 15) {
        return {
          doctor_message: extractedMsg.trim(),
          distress_score: distressScore,
          risk_tier: distressScore >= 70 ? 'HIGH' : distressScore >= 36 ? 'MODERATE' : 'LOW',
          mental_state_summary: isEn ? 'Clinical evaluation completed' : 'Doctor consultation active',
          emotional_biomarkers: ['Clinical Assessment'],
          detected_symptoms: [],
          suggested_specialist: 'GENERAL_PHYSICIAN',
          suggested_medicines: extractedMeds,
          model: modelName,
          provider: provider
        };
      }

      if (responseMsg.length > 10) {
        // Strip any raw json braces if wrapped
        const plainMsg = responseMsg.replace(/^[{\s]*"doctor_message"\s*:\s*"/i, '').replace(/"\s*,[\s\S]*$/, '').replace(/\\n/g, '\n').replace(/\\"/g, '"');
        return {
          doctor_message: plainMsg.trim() || responseMsg.trim(),
          distress_score: 30,
          risk_tier: 'LOW',
          mental_state_summary: isEn ? 'Clinical consultation completed' : 'Doctor consultation active',
          emotional_biomarkers: ['Health Assessment'],
          detected_symptoms: [],
          suggested_specialist: 'GENERAL_PHYSICIAN',
          model: modelName,
          provider: provider
        };
      }
    }

    return null;
  } catch (error) {
    console.error(`❌ [${provider} Error]:`, error.message);
    throw error;
  }
}

/**
 * Direct completion test function
 */
async function testAiCompletion(promptText, imageUrl = null) {
  const active = getActiveClient();
  if (!active) {
    throw new Error('Neither GROQ_API_KEY nor HF_TOKEN is configured in .env.');
  }

  const { client, model: modelName } = active;
  const content = [{ type: 'text', text: promptText || 'Hello, please introduce yourself.' }];
  if (imageUrl) {
    content.push({
      type: 'image_url',
      image_url: { url: imageUrl }
    });
  }

  const response = await client.chat.completions.create({
    model: modelName,
    messages: [
      {
        role: 'user',
        content: content
      }
    ]
  });

  return response.choices[0].message;
}

module.exports = {
  getClient: getActiveClient,
  consultQwenDoctor,
  testAiCompletion
};
