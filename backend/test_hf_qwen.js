/**
 * Test script for Hugging Face Router with Qwen model
 * Run using: node backend/test_hf_qwen.js
 */

const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const { OpenAI } = require('openai');

async function main() {
  const token = process.env.HF_TOKEN;
  console.log('----------------------------------------------------');
  console.log('🤖 Testing Hugging Face Router with OpenAI SDK');
  console.log('HF_TOKEN status:', token ? `Present (Length: ${token.length})` : 'MISSING in backend/.env');
  console.log('Base URL: https://router.huggingface.co/v1');
  console.log('Model: Qwen/Qwen3.8-Flash-Next:fastest');
  console.log('----------------------------------------------------');

  if (!token || token.includes('your_huggingface_token_here')) {
    console.error('❌ Please add your HF_TOKEN in backend/.env to run live inferences.');
    console.log('Example: HF_TOKEN=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx');
    process.exit(1);
  }

  const client = new OpenAI({
    baseURL: process.env.HF_BASE_URL || 'https://router.huggingface.co/v1',
    apiKey: token,
  });

  try {
    console.log('📡 Sending request to Hugging Face Router...');
    const chatCompletion = await client.chat.completions.create({
      model: process.env.HF_MODEL || 'Qwen/Qwen3.8-Flash-Next:fastest',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Describe this image in one sentence.',
            },
            {
              type: 'image_url',
              image_url: {
                url: 'https://cdn.britannica.com/61/93061-050-99147DCE/Statue-of-Liberty-Island-New-York-Bay.jpg',
              },
            },
          ],
        },
      ],
    });

    console.log('✅ Response Received:');
    console.log(chatCompletion.choices[0].message);
  } catch (err) {
    console.error('❌ API Error:', err.message);
  }
}

main();
