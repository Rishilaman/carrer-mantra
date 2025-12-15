import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDhfvL1wENfaEt7xwdpEh1VrSH7o7Jxf_8",
  authDomain: "areer-mantra-ai.firebaseapp.com",
  projectId: "areer-mantra-ai",
  storageBucket: "areer-mantra-ai.firebasestorage.app",
  messagingSenderId: "888916949334",
  appId: "1:888916949334:web:f68740759a353891147ef7",
  measurementId: "G-WMYQYCWRM6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Analytics (optional)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
