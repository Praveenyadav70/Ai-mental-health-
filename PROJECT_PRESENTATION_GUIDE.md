# AURA MIND: AI-Based Mental Health Support and Distress Monitoring Platform
## Complete Viva & Project Presentation Guide

---

### 1. Executive Summary & Project Title
- **Official Project Title:** **AI-Based Mental Health Support and Distress Monitoring Platform**
- **Codename / Brand:** **AURA MIND (MindCare Telehealth Cloud)**
- **Core Mission:** Provide an accessible, confidential, and evidence-based digital mental health platform that continuously assesses psychological distress, offers empathetic 24/7 AI-guided cognitive support, tracks longitudinal recovery trajectories, and connects directly to national crisis helplines (Tele-MANAS 14416 & KIRAN).

---

### 2. Architecture & Key Features

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            AURA MIND PLATFORM ARCHITECTURE                  │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
     ┌─────────────────────────────────┼─────────────────────────────────┐
     ▼                                 ▼                                 ▼
[MindCare Dashboard & Radar]   [Dr. Aastha AI Therapy]         [Crisis Shield & Tele-MANAS]
- Real-Time Distress Index      - Trauma-Informed Conversational - 1-Tap Tele-MANAS (14416)
- Daily Mood Check-In & Streak  - NLP Biomarker & Trauma Scoring - 1-Tap KIRAN (1800-599-0019)
- Standardized PHQ-9 & GAD-7   - Voice Micro-Tremor (Hz) Engine  - Trusted Contact Alert Beacon
- Longitudinal Risk Horizon    - PII-Scrubbing & SHA-256 Token   - Safe Havens Walk-in Finder
```

#### A. MindCare Command HQ (`/dashboard`)
1. **Real-Time Distress Index Gauge:** Live score from 0-100% computed from recent interactions, clinical assessments, and mood inputs.
2. **Standardized Clinical Screeners:**
   - **PHQ-9 (Depression Screener):** 9 standard clinical questions with automated score calculation (Minimal, Mild, Moderate, Moderately Severe, Severe) and tailored clinical next steps.
   - **GAD-7 (Anxiety Screener):** 7 standard clinical questions assessing generalized anxiety levels and somatic worry symptoms.
3. **Longitudinal Distress Trajectory:** Interactive Chart.js multi-horizon visualization supporting 1 Day, 1 Week, 1 Month, and 1 Year views to track recovery trends over time.
4. **Daily Mood & Emotion Journal:** Quick mood rating (Great, Good, Neutral, Low, Distressed) with streak tracker and reflective journaling.

#### B. Autonomous AI Healing Suite (Zero Doctor Dependency)
1. **AI Cognitive Distortion Lab (Thought Challenger):**
   - User types or speaks any stressful thought.
   - The AI identifies specific cognitive biases (*Catastrophizing*, *Mind Reading*, *All-or-Nothing Thinking*, *Emotional Reasoning*).
   - Generates 3 Evidence-Based Rational CBT Reframes and a 5-minute actionable behavioral homework step.
2. **Autonomous AI MindRx™ Care Plan Generator:**
   - Instead of needing an external doctor for a prescription, the AI synthesizes user telemetry and outputs an official **Non-Pharmacological MindRx Plan**:
     - *Vagal & Parasympathetic Reset dosage* (4-7-8 breathing protocol)
     - *Cognitive Thought Audit homework*
     - *Circadian 10-3-2-1-0 Sleep Protocol*
     - *Neuro-Nutrient & GABA support guideline*
     - *Digital Dopamine Detox Plan*
3. **60-Second Autonomous Panic Attack De-Escalator:**
   - Immediate physiological sigh respiration orb (2 rapid inhales, 1 long exhale) designed to rapidly lower tachycardia and vagal tension in under 60 seconds without waiting for an appointment.

#### C. Dr. Aastha AI Therapy (`ai-therapy`)
1. **Trauma-Informed NLP Engine:** Evaluates user inputs for emotional distress, panic symptoms, trauma flashbacks, or somatic anxiety.
2. **Acoustic Voice Micro-Tremor Detection:** Measures voice pitch stability and vocal jitter (Hz) during speech input to detect physiological distress even when words seem calm.
3. **Confidentiality & PII Scrubbing:** Automatically detects and replaces sensitive identifiers (Phone, Aadhaar, Legal IDs) with SHA-256 tokens before processing to ensure complete psychological safety.
4. **Bilingual Empathetic Support:** Fluent in English and Hinglish, designed for cultural sensitivity and de-escalation.

#### C. Grounding & Vagal Respiration Toolkit
1. **Interactive 4-7-8 Breathing Guide:** Visual expanding/contracting breath orb paced for vagal nerve activation (Inhale 4s, Hold 7s, Exhale 8s).
2. **5-4-3-2-1 Sensory Grounding Matrix:** Step-by-step cognitive de-escalation for acute panic attacks.
3. **Procedural Soundscape Generator:** Calming binaural audio (Gentle Rain, Ocean Waves, Tibetan Singing Bowl) synthesized in real-time via the browser's Web Audio API without requiring heavy external MP3 downloads.

#### D. Crisis Shield & Helplines
1. **National Tele-MANAS Integration (14416):** 1-tap direct dial to the Ministry of Health & Family Welfare's 24/7 mental health helpline.
2. **KIRAN Helpline (1800-599-0019):** Direct access to national psychological support.
3. **Safe Havens & Psychiatric Walk-in Locator:** Interactive Leaflet.js / OpenStreetMap map identifying nearby mental health centers, de-escalation units, and psychiatric crisis beds.

---

### 3. How to Demonstrate in a Project Presentation / Viva

1. **Step 1: Open the Application**
   - URL: `http://localhost:3000`
   - Show the landing page: Note the title **"AURA MIND - AI-Based Mental Health Support and Distress Monitoring Platform"**, live clinicians on duty, and crisis helpline badges.

2. **Step 2: 1-Click Fast Login**
   - Click **"👤 Patient (MindCare)"** on the sign-in modal.
   - Point out the **MindCare Command HQ**:
     - Distress Level gauge (Current baseline).
     - Daily Mood Check-In & Streak tracker.
     - Longitudinal Distress Trajectory chart (toggle between 1D, 1W, 1M, 1Y).

3. **Step 3: Take a Clinical Assessment (PHQ-9 or GAD-7)**
   - Click **"PHQ-9 & GAD-7 Tests"** in the sidebar.
   - Fill out the 9-question PHQ-9 screener or 7-question GAD-7 screener.
   - Click **"Submit & Calculate Clinical Score"** to show real-time scoring, severity tier, and clinical recommendation.

4. **Step 4: Demonstrate Dr. Aastha AI Therapy**
   - Click **"Dr. Aastha AI Therapy"** in the sidebar (or use the quick bar on the dashboard).
   - Type a prompt in Hindi or English (e.g., *"Mujhe bohot stress aur anxiety ho rahi hai, neend nahi aa rahi"*).
   - Show how the AI provides an empathetic response while updating the distress biomarker score in real-time.

5. **Step 5: Grounding Toolkit & Audio Relaxation**
   - Click **"4-7-8 Breathing & Grounding"** in the sidebar.
   - Click **"Start 4-7-8 Rhythm"** to demonstrate the breathing animation.
   - Click **"🌧️ Gentle Rain"** to demonstrate real-time procedural sound synthesis via Web Audio API.

6. **Step 6: Crisis SOS Shield**
   - Click the red **"CRISIS SOS (14416)"** button in the top navigation or sidebar.
   - Show the Tele-MANAS (14416) one-tap call button and confidential SOS care beacon.

---

### 4. Safety & Reversion Note

> **Note on Reversibility:**
> A clean Git checkpoint has been preserved:
> ```bash
> git reset --hard bcc8c6b
> ```
> Running this single command will instantly restore the original codebase if you ever wish to roll back.
