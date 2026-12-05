// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAKk68ybXZt17GWVzbiNc6sPbf0DmNDpTQ",
  authDomain: "aadhaar-save.firebaseapp.com",
  databaseURL: "https://aadhaar-save-default-rtdb.firebaseio.com",
  projectId: "aadhaar-save",
  storageBucket: "aadhaar-save.firebasestorage.app",
  messagingSenderId: "182052090785",
  appId: "1:182052090785:web:86d4ac2df03e75ddfb91e0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
