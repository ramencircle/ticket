// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCUmHiUZrRFiY1Y8e9-8oJRgNAp_E6gBNw",
  authDomain: "ticket-a1482.firebaseapp.com",
  projectId: "ticket-a1482",
  storageBucket: "ticket-a1482.firebasestorage.app",
  messagingSenderId: "457026778052",
  appId: "1:457026778052:web:a6ccf23010de252526aa91",
  measurementId: "G-WRT3S94GWE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);