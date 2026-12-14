/*
  api: la única función que usa el front para hablarle al backend.
  Arma el fetch, manda el token sola y devuelve siempre el mismo formato:

    { ok: true,  data }               -> salió bien; data es lo que respondió la API
    { ok: false, error: "mensaje" }   -> salió mal; error está listo para un toast

  Ejemplos:
    const result = await api("/rooms");                                  // GET
    const result = await api("/rooms", { method: "POST", body: room });  // POST con datos
    if (!result.ok) return toast.error(result.error);
*/

// Si algún día la API cambia de dirección, se configura con VITE_API_URL en frontend/.env
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const TOKEN_KEY = "aurora_token";

export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch solo falla así si no llegó al servidor (apagado, sin conexión, etc.)
    return { ok: false, status: 0, error: "No se pudo conectar con el servidor. ¿Está prendido el backend?" };
  }

  const data = await response.json().catch(() => null); // por si la respuesta viene vacía

  if (!response.ok) {
    return { ok: false, status: response.status, error: data?.error || "Ocurrió un error. Probá de nuevo." };
  }
  return { ok: true, status: response.status, data };
}
