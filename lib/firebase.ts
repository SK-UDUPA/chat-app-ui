import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

const firebaseConfig = {
   apiKey: "AIzaSyCQYx71M66jmCtBBUuRP9IvBVoZIOp0ftQ",
  authDomain: "telechat-1c798.firebaseapp.com",
  databaseURL: "https://telechat-1c798-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "telechat-1c798",
  storageBucket: "telechat-1c798.firebasestorage.app",
  messagingSenderId: "972587294959",
  appId: "1:972587294959:web:b95e13329885544ab57b1a",
  measurementId: "G-6CNK3P9K7W"

}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

export default app
