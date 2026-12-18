
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
  import { getDocs } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
  import { collection } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
  
  const firebaseConfig = {
    apiKey: "AIzaSyAuur1RhPdvuNd8gwEOxy_RDHwjAekzFwo",
    authDomain: "urban-threads-f8db5.firebaseapp.com",
    projectId: "urban-threads-f8db5",
    storageBucket: "urban-threads-f8db5.firebasestorage.app",
    messagingSenderId: "1087274698459",
    appId: "1:1087274698459:web:012a2bbfa4c1d57fdcaefe"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app)
  const db = getFirestore(app)

  export { app, auth, db, getDocs, collection }