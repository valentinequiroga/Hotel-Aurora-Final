import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { verificarToken } from "../middleware/auth.js";
import { crearUsuario, sinPassword } from "../helpers.js";

const router = Router();          // un "mini servidor" con las rutas de /auth (se conecta en index.js)

// Crea el token: adentro guardamos solo el id y el rol (nunca la contraseña).
// Vence a las 8 horas; después el usuario tiene que volver a loguearse.
const crearToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "8h" });


// POST /auth/register → crea una cuenta de HUÉSPED y la deja logueada.
// El rol lo fija el servidor: aunque alguien mande "role": "admin" en el body, se ignora.
router.post("/register", async (req, res) => {
  const resultado = await crearUsuario(req.body, "huesped");
  if (resultado.error) {
    return res.status(resultado.status).json({ error: resultado.error });
  }
  res.status(201).json({ token: crearToken(resultado.user), user: resultado.user });
});


// POST /auth/login → verifica email y contraseña y devuelve el token + los datos del usuario
router.post("/login", async (req, res) => {
  const { email = "", password = "" } = req.body;

  const [filas] = await db.query("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  const encontrado = filas[0];

  // bcrypt.compare: encripta lo que escribió el usuario y lo compara con lo guardado.
  // Si el email no existe o la contraseña no coincide damos el MISMO mensaje,
  // para no revelar qué emails están registrados.
  if (!encontrado || !(await bcrypt.compare(password, encontrado.password))) {
    return res.status(401).json({ error: "El email o la contraseña no son correctos." });
  }

  const user = sinPassword(encontrado);
  res.json({ token: crearToken(user), user });
});


// GET /auth/me → devuelve el usuario del token.
// El front lo usa al recargar la página, para recuperar la sesión con datos actualizados.
router.get("/me", verificarToken, async (req, res) => {
  const [filas] = await db.query(
    "SELECT id, name, email, phone, role, createdAt FROM users WHERE id = ?",
    [req.user.id]
  );
  if (filas.length === 0) {
    return res.status(401).json({ error: "La cuenta ya no existe." });
  }
  res.json(filas[0]);
});

export default router;
