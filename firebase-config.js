// La configuración web de Firebase es pública por diseño.
// No pegues aquí claves de cuenta de servicio, claves privadas ni secretos.
export const firebaseConfig = {
  apiKey: "AIzaSyDXMAah6BXhM6_7HzwbOuQb9ytsUY5Jx88",
  authDomain: "espera-en-dios.firebaseapp.com",
  projectId: "espera-en-dios",
  storageBucket: "espera-en-dios.firebasestorage.app",
  messagingSenderId: "938511090433",
  appId: "1:938511090433:web:6fccbb24f89bb832739100",
  measurementId: "G-HM7HH6KZ3H"
};

// Clave pública VAPID de Firebase Cloud Messaging (no es un secreto).
// Se obtiene en Firebase Console > Configuración del proyecto > Cloud Messaging > Certificados Web Push.
export const firebaseVapidKey = "";

export const firebaseConfigured = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.length > 0 && !value.startsWith("REEMPLAZAR_")
);
