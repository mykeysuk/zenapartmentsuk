const firebaseConfig = {
    apiKey: "AIzaSyDH_JkbIkz3tgGJF5DzhFOCUzvo8ZTg_Wc",
    authDomain: "zen-apartment.firebaseapp.com",
    projectId: "zen-apartment",
    storageBucket: "zen-apartment.firebasestorage.app",
    messagingSenderId: "510360742924",
    appId: "1:510360742924:web:132e40945b7213c8f21229",
    measurementId: "G-REMVC316SG"
};

// Initialize Firebase (Compat)
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    // Global auth reference
    window.auth = firebase.auth();
    // Keep db reference for favorites/premium features
    window.db = firebase.firestore();
    console.log("Firebase initialized successfully");
} else {
    console.error("Firebase SDK not loaded. Check your script tags.");
}
