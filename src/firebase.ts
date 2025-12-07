import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA0VqJocCmxI2LpoiK7idd4m7exfbbaJ_k",
  authDomain: "pbp-chatapp-6adfa.firebaseapp.com",
  projectId: "pbp-chatapp-6adfa",
  storageBucket: "pbp-chatapp-6adfa.appspot.com",
  messagingSenderId: "520460882238",
  appId: "1:520460882238:web:e3d50eb7eb6b1c72d6dc6f",
  measurementId: "G-1JGBR3B8VY"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
