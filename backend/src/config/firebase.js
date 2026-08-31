const admin = require('firebase-admin');

let initialized = false;

function initFirebase() {
  if (initialized) return admin;
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp();
  } else {
    // For local dev without credentials - initialize with projectId only (will fail on verify, but allows server to start)
    const projectId = process.env.FIREBASE_PROJECT_ID || 'talentforge-demo';
    admin.initializeApp({ projectId });
    console.warn('Firebase Admin initialized without service account - auth verification will fail until FIREBASE_SERVICE_ACCOUNT is set');
  }
  initialized = true;
  return admin;
}

function getFirestore() {
  initFirebase();
  return admin.firestore();
}

function getAuth() {
  initFirebase();
  return admin.auth();
}

module.exports = { initFirebase, getFirestore, getAuth, admin };
