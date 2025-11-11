// Firebase Configuration
// Replace these values with your actual Firebase project configuration
// Get these from Firebase Console > Project Settings > Your Apps > Web App

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

// Your Firebase configuration object
// TODO: Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAYtg0fx4BTB6b7KGoZicOHTmcCSlDsu-M",
  authDomain: "aurova-5d79f.firebaseapp.com",
  projectId: "aurova-5d79f",
  storageBucket: "aurova-5d79f.firebasestorage.app",
  messagingSenderId: "837447523263",
  appId: "1:837447523263:web:51c821e71d22959474df0a",
  measurementId: "G-NK250XGPB2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Export auth state observer
export { onAuthStateChanged };

// Log initialization (remove in production)
console.log('Firebase initialized successfully');
