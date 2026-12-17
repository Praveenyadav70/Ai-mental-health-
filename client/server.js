/**
 * ============================================================================
 * MEDIRESQ - User Client Web Portal (Patient, Doctor, Ambulance Paramedic)
 * Port: 3000
 * Architecture: Node.js + Express + EJS Templates + Vanilla CSS/JS
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const app = express();
const PORT = process.env.CLIENT_PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// Configure EJS Template Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares & Static Assets
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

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

// ⚡ PROXY: Forward all /api/* requests directly to Backend REST API (Port 5000)
app.use('/api', async (req, res) => {
  const backendTarget = `${BACKEND_URL}/api${req.url}`;
  try {
    const options = {
      method: req.method,
      headers: {
        'Content-Type': req.headers['content-type'] || 'application/json',
        ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {}),
        ...(req.headers['x-user-role'] ? { 'x-user-role': req.headers['x-user-role'] } : {}),
        ...(req.headers['x-user-id'] ? { 'x-user-id': req.headers['x-user-id'] } : {})
      }
    };
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body && Object.keys(req.body).length > 0) {
      options.body = JSON.stringify(req.body);
    }
    const response = await fetch(backendTarget, options);
    const data = await response.text();
    res.status(response.status);
    const contentType = response.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);
    return res.send(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: 'Backend REST API is unreachable on ' + BACKEND_URL,
      details: err.message
    });
  }
});

// Client Web Routes
app.get(['/login', '/signin'], (req, res) => {
  res.render('login', {
    title: 'MEDIRESQ - Sign In & Health Cloud Access',
    authMode: 'login',
    firebaseConfig,
    isFirebaseConnected: true,
    backendUrl: BACKEND_URL
  });
});

app.get(['/register', '/signup'], (req, res) => {
  res.render('register', {
    title: 'MEDIRESQ - Create Account & Register',
    authMode: 'register',
    firebaseConfig,
    isFirebaseConnected: true,
    backendUrl: BACKEND_URL
  });
});

app.get('/dashboard', (req, res) => {
  res.render('dashboard', {
    title: 'AURA MIND - Mental Health Support & Distress Monitoring Platform',
    firebaseConfig,
    isFirebaseConnected: true,
    backendUrl: BACKEND_URL,
    broadcastMessage: 'AURA MIND Tele-MANAS (14416) crisis lines and continuous AI distress monitoring radar are active.'
  });
});

app.get('*', (req, res) => {
  res.render('index', {
    title: 'AURA MIND - AI-Based Mental Health Support and Distress Monitoring Platform',
    platform: 'AURA MIND MindCare Patient, Psychiatrist & Crisis Portal',
    version: '2.0.0',
    firebaseConfig,
    isFirebaseConnected: true,
    backendUrl: BACKEND_URL,
    broadcastMessage: 'AURA MIND Tele-MANAS (14416) crisis lines and continuous AI distress monitoring radar are active.'
  });
});

app.listen(PORT, () => {
  console.log('================================================================');
  console.log(`👤 MEDIRESQ User Client Portal running at: http://localhost:${PORT}`);
  console.log(`🔗 Connected Backend API: ${BACKEND_URL}`);
  console.log('================================================================');
});

module.exports = app;
