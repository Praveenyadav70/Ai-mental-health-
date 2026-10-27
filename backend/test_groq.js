/**
 * Test script for Groq Ultra-Fast AI LPU
 * Run using: node backend/test_groq.js
 */

const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const { OpenAI } = require('openai');

async function main() {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';
  const baseURL = process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1';

  console.log('----------------------------------------------------');
  console.log('⚡ Testing Groq Ultra-Fast AI LPU');
  console.log('API Key Status:', apiKey ? `Present (Length: ${apiKey.length})` : 'MISSING in backend/.env');
  console.log('Base URL:', baseURL);
  console.log('Model:', model);
  console.log('----------------------------------------------------');

  if (!apiKey || !apiKey.startsWith('gsk_')) {
    console.error('❌ Please verify your GROQ_API_KEY in backend/.env (must start with gsk_)');
    process.exit(1);
  }

  const client = new OpenAI({
    baseURL: baseURL,
    apiKey: apiKey,
  });

  try {
    console.log('📡 Sending test query to Groq...');
    const chatCompletion = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'user',
          content: 'Hello Dr. Aastha! Respond with 1 comforting sentence strictly in natural conversational Hinglish (Hindi written in English alphabet, e.g. "Aap chinta mat kijiye, paani pijiye aur rest karein"). STRICT RULE: Absolutely DO NOT output Devanagari script.'
        }
      ],
      temperature: 0.3,
      max_tokens: 150
    });

    console.log('✅ Response Received Successfully:');
    console.log(chatCompletion.choices[0].message.content);
  } catch (err) {
    console.error('❌ Groq API Error:', err.message);
  }
}

main();
