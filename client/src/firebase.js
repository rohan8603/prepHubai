import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBTmEqQ7ro81SH9FPZMb7mB4UTIE6KB6O4",
  authDomain: "prephub-ainew.firebaseapp.com",
  projectId: "prephub-ainew",
  storageBucket: "prephub-ainew.firebasestorage.app",
  messagingSenderId: "104540409220",
  appId: "1:104540409220:web:a292eda6c17c815e6de1d1",
  measurementId: "G-9KHF8DZVD9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);