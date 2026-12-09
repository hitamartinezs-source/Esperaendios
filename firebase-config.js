// La configuración web de Firebase es pública por diseño.
// No pegues aquí claves de cuenta de servicio, claves privadas ni secretos.
export const firebaseConfig = {
  apiKey: "REEMPLAZAR_API_KEY",
  authDomain: "REEMPLAZAR_AUTH_DOMAIN",
  projectId: "REEMPLAZAR_PROJECT_ID",
  appId: "REEMPLAZAR_APP_ID"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  value => typeof value === "string" && value.length > 0 && !value.startsWith("REEMPLAZAR_")
);
