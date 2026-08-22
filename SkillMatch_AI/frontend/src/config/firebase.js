import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { initializeFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDp_Mdz4Bgw7cAP3USJ4_Z-MiWttTn-HKw",
    authDomain: "skillmatch-ai-aedf2.firebaseapp.com",
    projectId: "skillmatch-ai-aedf2",
    storageBucket: "skillmatch-ai-aedf2.firebasestorage.app",
    messagingSenderId: "333415814629",
    appId: "1:333415814629:web:6bd89a81ac1142f5428b0c",
    measurementId: "G-ZQ38WE5HQ1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
const auth = getAuth(app);

// Use initializeFirestore with Long Polling fix for 'Client is Offline' error
const db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
});

const storage = getStorage(app);

export { app, analytics, auth, db, storage };
