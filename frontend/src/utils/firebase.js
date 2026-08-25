
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "demoninterview.firebaseapp.com",
  projectId: "demoninterview",
  storageBucket: "demoninterview.firebasestorage.app",
  messagingSenderId: "404232159603",
  appId: "1:404232159603:web:8abf5ac94cbd10cbbf4506"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth , provider}