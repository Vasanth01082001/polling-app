import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
// You can obtain these details from the Firebase Console > Project settings > General > Your apps
const firebaseConfig = {
    apiKey: "AIzaSyCNLTj27ZNKXUPqFiQQx9PgIIVUqAwlR0E",
    authDomain: "vkpolls-1c991.firebaseapp.com",
    projectId: "vkpolls-1c991",
    storageBucket: "vkpolls-1c991.firebasestorage.app",
    messagingSenderId: "511373142230",
    appId: "1:511373142230:web:ac162f8bab853b60398177"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
