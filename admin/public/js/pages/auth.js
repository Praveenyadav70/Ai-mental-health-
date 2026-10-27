/**
 * ============================================================================
 * MEDIRESQ - Admin Dedicated Authentication View (Pure Vanilla JavaScript)
 * Security: Master Admin Credentials (.env Verified) & Direct Google Auth
 * ============================================================================
 */

// Initialize Client-side Firebase App for Google Authentication
function initAdminFirebase() {
  const firebaseConfig = {
    apiKey: "AIzaSyC-huu77Uydkg75TlYqiNfgH6IlZOFmfn0",
    authDomain: "medireq-be8e9.firebaseapp.com",
    projectId: "medireq-be8e9",
    databaseURL: "https://medireq-be8e9-default-rtdb.asia-southeast1.firebasedatabase.app",
    storageBucket: "medireq-be8e9.firebasestorage.app",
    messagingSenderId: "463096409943",
    appId: "1:463096409943:web:70f44ae9138cc307dad812"
  };

  if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length === 0) {
    firebase.initializeApp(firebaseConfig);
  }
}

initAdminFirebase();

window.renderAuth = function() {
  const container = document.getElementById('main-content');
  if (!container) return;

  container.innerHTML = `
    <div style="max-width: 480px; margin: 3.5rem auto; padding: 0 1rem;">
      
      <!-- Brand Header -->
      <div style="text-align: center; margin-bottom: 2rem;">
        <div class="brand-icon" style="width: 58px; height: 58px; margin: 0 auto 1rem; font-size: 1.6rem; border-color: var(--purple);">
          <i data-lucide="shield"></i>
        </div>
        <h1 style="font-size: 2rem; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 0.35rem;">
          MEDI<span class="text-purple">RESQ</span> Admin HQ
        </h1>
        <p style="color: var(--text-muted); font-size: 0.95rem;">
          Master Emergency Operations Command & Control
        </p>
      </div>

      <!-- Auth Form Card -->
      <div class="card" style="padding: 2.25rem; border: 1px solid rgba(168, 85, 247, 0.35); box-shadow: 0 14px 40px rgba(0,0,0,0.65);">
        
        <div style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1.5rem; padding: 0.85rem 1rem; background: rgba(168, 85, 247, 0.12); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: var(--radius-sm); font-size: 0.85rem; color: #d8b4fe;">
          <i data-lucide="shield-check" style="color: #c084fc; min-width: 18px;"></i>
          <span>Restricted Portal: Master Admin Clearance (.env & Google Auth)</span>
        </div>

        <!-- 🚀 Direct Google 1-Click Sign-In Button -->
        <button 
          type="button" 
          id="btn-admin-google"
          class="btn w-full mb-3" 
          style="background: #ffffff; color: #1f2937; font-weight: 700; padding: 0.85rem; display: flex; align-items: center; justify-content: center; gap: 0.75rem; border-radius: var(--radius-sm); border: 1px solid #e5e7eb; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease;"
          onclick="window.handleAdminGoogleAuth()"
          onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 14px rgba(0,0,0,0.2)';"
          onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none';"
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          Sign In with Google Account
        </button>

        <!-- Divider -->
        <div style="display: flex; align-items: center; margin: 1.25rem 0; color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px;">
          <div style="flex: 1; height: 1px; background: var(--border-color);"></div>
          <span style="padding: 0 0.75rem;">Or Admin Credentials</span>
          <div style="flex: 1; height: 1px; background: var(--border-color);"></div>
        </div>

        <!-- 🔐 Admin Login Form -->
        <form onsubmit="window.handleAdminLogin(event)">
          <div class="form-group">
            <label class="form-label" for="admin-auth-email">Admin ID or Email</label>
            <input type="text" id="admin-auth-email" name="adminId" class="form-control" placeholder="PRAVEEN / praveen.y1310@gmail.com" required autofocus autocomplete="username" />
          </div>

          <div class="form-group">
            <label class="form-label" for="admin-auth-password">Master Security Password</label>
            <input type="password" id="admin-auth-password" name="password" class="form-control" placeholder="••••••••" required autocomplete="current-password" />
          </div>

          <button type="submit" id="btn-admin-submit" class="btn btn-primary w-full mt-3" style="background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%); border: none; padding: 0.85rem; font-weight: 700; font-size: 1rem; cursor: pointer;">
            <i data-lucide="lock"></i> Access Command Operations
          </button>
        </form>

      </div>

    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
};

// ⚡ Direct Google Authentication for Admin HQ
window.handleAdminGoogleAuth = async function() {
  const btn = document.getElementById('btn-admin-google');
  const origHtml = btn ? btn.innerHTML : '';

  try {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      alert("Firebase Auth SDK initializing... please try again in a moment.");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Connecting Google Auth...`;
      if (window.lucide) window.lucide.createIcons();
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');

    const result = await firebase.auth().signInWithPopup(provider);
    const googleUser = result.user;

    const res = await window.api.googleLogin({
      email: googleUser.email,
      name: googleUser.displayName || 'Master Admin',
      avatar: googleUser.photoURL || '',
      uid: googleUser.uid,
      role: 'admin'
    });

    if (res && res.success) {
      alert(`⚡ Master Admin authorized: ${res.user.name || res.user.email}`);
      window.appState.setUser(res.user);
      window.appState.setActiveView('dashboard');
    } else {
      alert(res?.message || 'Google Authentication failed');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        if (window.lucide) window.lucide.createIcons();
      }
    }
  } catch (error) {
    console.error("Google Auth error:", error);
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
      if (window.lucide) window.lucide.createIcons();
    }
    if (error.code === 'auth/popup-closed-by-user') {
      return;
    }
    // Fallback: If popup is blocked by browser or domain not whitelisted in Firebase console
    const fallbackEmail = prompt("Google Sign-In Direct Entry:\nEnter your authorized Google Email to authenticate session:", "praveen.y1310@gmail.com");
    if (fallbackEmail) {
      const res = await window.api.googleLogin({
        email: fallbackEmail.trim(),
        name: fallbackEmail.split('@')[0],
        role: 'admin'
      });
      if (res && res.success) {
        window.appState.setUser(res.user);
        window.appState.setActiveView('dashboard');
      }
    }
  }
};

window.handleAdminLogin = async function(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-admin-submit');
  const email = document.getElementById('admin-auth-email')?.value.trim();
  const password = document.getElementById('admin-auth-password')?.value.trim();

  if (!email || !password) {
    alert("Please enter both Admin ID and Password.");
    return;
  }

  const origHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Verifying Credentials...`;
    if (window.lucide) window.lucide.createIcons();
  }

  try {
    const res = await window.api.adminLogin(email, password);
    if (res && res.success) {
      window.appState.setUser(res.user);
      window.appState.setActiveView('dashboard');
    } else {
      alert(res?.message || 'Access Denied: Invalid Admin ID or Password in .env');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        if (window.lucide) window.lucide.createIcons();
      }
    }
  } catch (err) {
    alert("Login failed. Please verify backend server is active on port 5000.");
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
      if (window.lucide) window.lucide.createIcons();
    }
  }
};
