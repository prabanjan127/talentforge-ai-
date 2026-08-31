const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore: getFirestoreAdmin } = require('firebase-admin/firestore');
const { getAuth: getAuthAdmin } = require('firebase-admin/auth');
const admin = require('firebase-admin');

let initialized = false;

function initFirebase() {
  if (initialized) return admin;
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    initializeApp({ credential: cert(serviceAccount) });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    initializeApp();
  } else {
    const projectId = process.env.FIREBASE_PROJECT_ID || 'talentforge-demo';
    initializeApp({ projectId });
    console.warn('Firebase Admin initialized without service account - auth verification will fail until FIREBASE_SERVICE_ACCOUNT is set');
  }
  initialized = true;
  return admin;
}

function getFirestore() {
  if (process.env.DEMO_MODE === 'true') throw new Error('Firestore disabled in DEMO_MODE');
  initFirebase();
  return getFirestoreAdmin();
}

function getAuth() {
  initFirebase();
  return getAuthAdmin();
}

module.exports = { initFirebase, getFirestore, getAuth, admin };
