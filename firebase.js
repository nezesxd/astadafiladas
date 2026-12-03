// 1) Substitua pelos dados do seu projeto Firebase (Configurações do projeto > Seus apps).
// 2) Ative o Firestore Database.
// ATENÇÃO: ADMIN_PIN protege apenas a interface; não é autenticação segura no servidor.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
export const firebaseConfig = {
  apiKey: "AIzaSyBcWq9L7pN9jHrg7at3ozj2YKxDVmss56U",
  authDomain: "astadafi-484a8.firebaseapp.com",
  projectId: "astadafi-484a8",
  storageBucket: "astadafi-484a8.firebasestorage.app",
  messagingSenderId: "143622892683",
  appId: "1:143622892683:web:a40665cbf7618c4fde788e"
};
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const ADMIN_WHATSAPP = "5571992008368";
export const IMGBB_API_KEY = "5a46a7d47b51c80e28a41fd582ed6915"; // Obtenha em https://api.imgbb.com/
export const ADMIN_PIN = "3322"; // ALTERE AQUI: use exatamente 4 números.
