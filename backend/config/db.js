

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

let firebaseApp = null;
let database = null;
let isFirebaseConnected = false;

// Firebase Web SDK config from environment variab les
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyC-huu77Uydkg75TlYqiNfgH6IlZOFmfn0",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "medireq-be8e9.firebaseapp.com",
  databaseURL: process.env.FIREBASE_DATABASE_URL || "https://medireq-be8e9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: process.env.FIREBASE_PROJECT_ID || "medireq-be8e9",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "medireq-be8e9.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "463096409943",
  appId: process.env.FIREBASE_APP_ID || "1:463096409943:web:70f44ae9138cc307dad812",
  measurementId: process.env.FIREBASE_MEASUREMENT_ID || "G-S31JS8YWT1"
};

try {
  const { initializeApp, getApps } = require('firebase/app');
  const { getDatabase } = require('firebase/database');

  if (getApps().length === 0) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApps()[0];
  }

  if (firebaseConfig.databaseURL) {
    database = getDatabase(firebaseApp);
    isFirebaseConnected = true;
    console.log(`🔥 [DB Config] Firebase Realtime Cloud Connected -> Project: ${firebaseConfig.projectId}`);
  }
} catch (error) {
  console.warn('⚠️ [DB Config] Firebase initialization notice (Operating in hybrid mode):', error.message);
  isFirebaseConnected = false;
}

/**
 * REST helper to sync data to Firebase Realtime Cloud
 */
async function firebaseRestSet(path, data) {
  if (!firebaseConfig.databaseURL) return null;
  try {
    const url = `${firebaseConfig.databaseURL.replace(/\/$/, '')}/${path}.json`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    // In-memory fallback
  }
  return null;
}

async function firebaseRestGet(path) {
  if (!firebaseConfig.databaseURL) return null;
  try {
    const url = `${firebaseConfig.databaseURL.replace(/\/$/, '')}/${path}.json`;
    const response = await fetch(url);
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    // In-memory fallback
  }
  return null;
}

module.exports = {
  firebaseConfig,
  firebaseApp,
  database,
  isFirebaseConnected,
  firebaseRestSet,
  firebaseRestGet
};
