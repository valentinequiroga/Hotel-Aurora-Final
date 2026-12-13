import bcrypt from "bcryptjs";
import db from "./db.js";

// Funciones chicas que usan varias rutas (auth.js y users.js)

export const esEmailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Mismo formato de id que usaba el front: "u-lq3k9x2a-4f8kz"
export const generarId = (prefijo) =>
  `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// Nunca mandamos la contraseña (ni encriptada) al front
export const sinPassword = ({ password: _password, ...resto }) => resto;

// Valida los datos de una cuenta nueva. Devuelve el mensaje de error, o null si está todo bien.
// La usan el registro (huéspedes) y el alta de administradores.
export function validarCuenta({ name = "", email = "", password = "" }) {
  if (!name.trim() || !email.trim() || !password) return "Completá nombre, email y contraseña.";
  if (!esEmailValido(email.trim())) return "El email no es válido.";
  if (password.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
  return null;
}

// Crea una cuenta en la base con el rol indicado ("huesped" o "admin").
// Devuelve { user } si salió bien, o { status, error } si no (para responder con ese código).
export async function crearUsuario({ name = "", email = "", phone = "", password = "" }, role) {
  const error = validarCuenta({ name, email, password }); // el front se puede saltear (por ejemplo, con Postman)
  if (error) return { status: 400, error };

  const emailNormalizado = email.trim().toLowerCase();
  const [existentes] = await db.query("SELECT id FROM users WHERE email = ?", [emailNormalizado]);
  if (existentes.length > 0) return { status: 409, error: "Ya existe una cuenta con ese email." };

  // bcrypt.hash: encripta la contraseña. El 10 es cuántas "vueltas" hace (más = más seguro y más lento)
  const passwordEncriptada = await bcrypt.hash(password, 10);
  const id = generarId("u");

  // Los ? se reemplazan por los valores del array: así evitamos inyección SQL
  await db.query(
    "INSERT INTO users (id, name, email, phone, password, role, createdAt) VALUES (?, ?, ?, ?, ?, ?, CURDATE())",
    [id, name.trim(), emailNormalizado, phone.trim(), passwordEncriptada, role]
  );

  const [filas] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
  return { user: sinPassword(filas[0]) };
}
