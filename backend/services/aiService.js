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
      provider: 'Groq Ultra-Fast LPU'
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

CRITICAL COMMUNICATION RULES:
1. NO GREETINGS: Do NOT say "Hello I am Dr. Aastha" or "Namaste! Main Dr. Aastha hoon". Jump straight into the clinical assessment.
2. CONCISE POINT-WISE FORMAT (120-180 words max):
   Organize "doctor_message" strictly into clear bullet points:
   • **Clinical Assessment & Possible Cause:** Probable reason for the symptom (lower abdominal strain, UTI, muscular spasm, indigestion, viral, anxiety).
   • **Immediate Home Care & Relief:** 2-3 specific actionable steps (warm compress, hydration, posture, rest).
   • **Safe OTC Medication:** Name safe medicine (e.g. Paracetamol 650mg or Antacid) with timing & dosage.
   • **Red Flag Warnings:** Danger symptoms requiring immediate hospital/ER visit.
3. Keep distress_score between 12 (routine wellness) and 95 (emergency).
4. Return STRICT JSON object ONLY matching this schema:
{
  "doctor_message": "Concise point-wise clinical guidance...",
  "distress_score": 35,
  "risk_tier": "LOW" | "MODERATE" | "HIGH",
  "mental_state_summary": "1-sentence summary",
  "emotional_biomarkers": ["Discomfort", "Pain"],
  "detected_symptoms": ["lower body pain"],
  "suggested_specialist": "GENERAL_PHYSICIAN",
  "suggested_medicines": [
    {
      "name": "Tab. Paracetamol 650mg",
      "dosage": "1 Tablet",
      "timing": "After meals",
      "frequency": "SOS (as needed)",
      "duration": "2 Days",
      "purpose": "Mild Pain Relief"
    }
  ]
}`;

  // Build user content parts (multimodal if image present)
  const userContent = [];
  
  const textPrompt = `Patient Query: "${message || 'Please examine the symptoms.'}"\nAcoustic Voice Tremor: ${tremorHz || 0} Hz\nSelected Language Mode: ${language}\nRespond strictly with a valid JSON object matching the clinical schema.`;
  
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
        max_tokens: 500,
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
          max_tokens: 500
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
            max_tokens: 500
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

/**
 * Autonomous AI Cognitive Distortion & CBT Reframing Engine
 */
async function consultCbtReframer({ thought, language = 'hinglish' }) {
  const active = getActiveClient();
  const lowerThought = (thought || '').toLowerCase();

  // Intelligent Rule-Based Fallback Dataset
  const ruleDistortions = [];
  if (lowerThought.includes('never') || lowerThought.includes('always') || lowerThought.includes('kabhi nahi') || lowerThought.includes('hamesha') || lowerThought.includes('har baar')) {
    ruleDistortions.push({
      name: 'Overgeneralization',
      explanation: 'Viewing a single temporary negative event as a never-ending pattern of defeat.'
    });
  }
  if (lowerThought.includes('ruined') || lowerThought.includes('khatam') || lowerThought.includes('barbaad') || lowerThought.includes('worst') || lowerThought.includes('die') || lowerThought.includes('destroy')) {
    ruleDistortions.push({
      name: 'Catastrophizing (Magnification)',
      explanation: 'Exaggerating the importance of a setback and assuming the absolute worst possible outcome.'
    });
  }
  if (lowerThought.includes('hate') || lowerThought.includes('soch rahe') || lowerThought.includes('they think') || lowerThought.includes('everyone') || lowerThought.includes('sab log')) {
    ruleDistortions.push({
      name: 'Mind Reading',
      explanation: 'Arbitrarily concluding that someone is reacting negatively to you without checking facts.'
    });
  }
  if (lowerThought.includes('worthless') || lowerThought.includes('failure') || lowerThought.includes('loser') || lowerThought.includes('koi fayda nahi') || lowerThought.includes('useless')) {
    ruleDistortions.push({
      name: 'All-or-Nothing (Black & White Thinking)',
      explanation: 'Looking at things in absolute, black-and-white categories with no middle ground.'
    });
  }
  if (lowerThought.includes('feel') && (lowerThought.includes('stupid') || lowerThought.includes('danger') || lowerThought.includes('darr lag raha'))) {
    ruleDistortions.push({
      name: 'Emotional Reasoning',
      explanation: 'Assuming that your negative emotions necessarily reflect how things really are: "I feel it, therefore it must be true."'
    });
  }

  if (ruleDistortions.length === 0) {
    ruleDistortions.push({
      name: 'Cognitive Filtering & Selective Abstraction',
      explanation: 'Dwelling on the negative details of a situation while screening out all positive aspects.'
    });
  }

  if (active) {
    try {
      const { client, model: modelName } = active;
      const completion = await client.chat.completions.create({
        model: modelName,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content: `You are an expert Clinical Cognitive Behavioral Therapy (CBT) and Neuro-linguistic Psychologist.
Analyze the user's negative automatic thought and return a clean JSON object:
{
  "distortions": [
    {"name": "Name of distortion", "explanation": "Why this thought fits this distortion"}
  ],
  "reframes": [
    "Rational reframe 1: Objective fact-based perspective",
    "Rational reframe 2: Self-compassion perspective",
    "Rational reframe 3: Solution/Action oriented perspective"
  ],
  "homework": "One 5-minute actionable behavioral step the user can do right now",
  "affirmation": "A short, scientifically grounded calming anchor phrase"
}
Output STRICT JSON ONLY. No markdown backticks, no preamble.`
          },
          {
            role: 'user',
            content: `Analyze this thought: "${thought}"`
          }
        ]
      });

      const raw = completion.choices[0].message.content.trim();
      const cleaned = raw.replace(/^```json/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        success: true,
        thought,
        distortions: parsed.distortions || ruleDistortions,
        reframes: parsed.reframes || [
          "One setback does not define my capability or future.",
          "I am reacting to a feeling of distress, not an objective catastrophe.",
          "I can take one small constructive action right now."
        ],
        homework: parsed.homework || "Write down 2 pieces of factual evidence that contradict this negative thought.",
        affirmation: parsed.affirmation || "This uncomfortable feeling is temporary. I have overcome stress before and I am capable."
      };
    } catch (e) {
      console.warn('CBT LLM fallback activated:', e.message);
    }
  }

  // Clinical Rule-based Fallback
  return {
    success: true,
    thought,
    distortions: ruleDistortions,
    reframes: [
      "Ye sthiti temporary hai aur mera reaction mere stress ki wajah se bada lag raha hai. Reality utni buri nahi hai.",
      "Mujhse ek galti ya setback hua hai, iska matlab ye nahi ki sab kuch khatam ho gaya.",
      "Main sabhi cheezon ko control nahi kar sakta, lekin agle 10 minute me apna dhyan shant karke ek chota step le sakta hoon."
    ],
    homework: "Take 5 slow breaths (4-7-8 rhythm), drink a glass of water, and write down 1 thing that went right today.",
    affirmation: "My thoughts are suggestions, not absolute facts. I choose calm and rational clarity."
  };
}

/**
 * Autonomous AI MindRx™ Clinical Care Plan Generator
 */
async function generateMindRxAI({ distressScore = 25, phqScore = 0, gadScore = 0, symptoms = [], mood = 'Neutral' }) {
  const score = Number(distressScore);
  const tier = score >= 70 ? 'CRITICAL_HIGH' : (score >= 40 ? 'MODERATE' : 'OPTIMAL_MILD');

  return {
    success: true,
    mindRxId: 'RX-' + Date.now().toString(36).toUpperCase(),
    issuedAt: new Date().toISOString(),
    clinicalProfile: {
      distressIndex: score + '%',
      tier,
      phqDepressionLevel: phqScore >= 15 ? 'Moderately Severe' : (phqScore >= 10 ? 'Moderate' : (phqScore >= 5 ? 'Mild' : 'Minimal')),
      gadAnxietyLevel: gadScore >= 15 ? 'Severe Anxiety' : (gadScore >= 10 ? 'Moderate Anxiety' : (gadScore >= 5 ? 'Mild Anxiety' : 'Minimal Anxiety')),
      recordedMood: mood
    },
    protocols: [
      {
        category: '🫁 Vagal Nerve Stimulation & Somatics',
        title: 'Parasympathetic Reset Protocol',
        dosage: tier === 'CRITICAL_HIGH' ? '3 sessions daily (Morning, Post-Noon, Bedtime)' : '2 sessions daily (Morning & Night)',
        instructions: 'Perform 4-7-8 Breathing (Inhale 4s, Hold 7s, Exhale 8s) for 4 full cycles. If panic rises, splash cold water on face for 10 seconds to trigger the mammalian dive reflex.'
      },
      {
        category: '🧠 Cognitive Restructuring',
        title: 'Daily Socratic Thought Audit',
        dosage: 'Once every evening (10 mins)',
        instructions: 'Use the AI Cognitive Distortion Lab to dissect 1 distressing thought. Write down counter-evidence and replace it with a compassionate reframe.'
      },
      {
        category: '🌙 Circadian & Sleep Architecture',
        title: '10-3-2-1-0 Sleep Hygiene',
        dosage: 'Every Night',
        instructions: '10 hrs before bed: No caffeine. 3 hrs before: No heavy meals. 2 hrs before: No intense work. 1 hr before: Zero blue light/screens. 0: Times hitting snooze in the morning.'
      },
      {
        category: '🥗 Neuro-Nutritional & Hydration Support',
        title: 'Neurotransmitter Balance Guideline',
        dosage: 'Daily Ongoing',
        instructions: 'Drink 2.5–3 Litres water with electrolytes. Include Magnesium-rich seeds/nuts and warm Chamomile or herbal tea before sleep to lower evening cortisol.'
      },
      {
        category: '📵 Digital Dopamine Detox',
        title: 'Sensory Overload Prevention',
        dosage: 'Daily (2x 30-min windows)',
        instructions: 'Take two 30-minute zero-screen intervals during the day. Spend at least 15 minutes in natural morning sunlight to boost serotonin.'
      }
    ]
  };
}

module.exports = {
  getClient: getActiveClient,
  consultQwenDoctor,
  testAiCompletion,
  consultCbtReframer,
  generateMindRxAI
};
