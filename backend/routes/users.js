import { Router } from "express";
import db from "../db.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";
import { crearUsuario } from "../helpers.js";

const router = Router();

// Todas las rutas de /users son solo para admin, así que ponemos los middleware una sola vez acá
router.use(verificarToken, soloAdmin);

const ESTADOS_ACTIVOS = ["pendiente", "confirmada", "checkin"];  // igual que ACTIVE_STATUSES del front

/*
  Roles: no hay ruta para cambiar el rol de una cuenta.
  - Los huéspedes se registran solos (POST /auth/register) y siempre son huéspedes.
  - Los empleados de recepción los da de alta un admin (POST /users) y nacen como admin.
  - Si un empleado deja de trabajar, se elimina su cuenta (DELETE /users/:id).
*/


// GET /users → lista de usuarios, sin contraseñas.
// La usan Usuarios, Reservas y Ocupación para mostrar el nombre de cada huésped.
router.get("/", async (req, res) => {
  const [filas] = await db.query(
    "SELECT id, name, email, phone, role, createdAt FROM users ORDER BY name"
  );
  res.json(filas);
});


// POST /users → un admin da de alta a otro admin (un empleado de recepción).
// Body: { name, email, phone, password } → la contraseña inicial se la pasa el admin al empleado.
router.post("/", async (req, res) => {
  const resultado = await crearUsuario(req.body, "admin");
  if (resultado.error) {
    return res.status(resultado.status).json({ error: resultado.error });
  }
  res.status(201).json(resultado.user);
});


// DELETE /users/:id → elimina la cuenta (si no tiene reservas activas)
router.delete("/:id", async (req, res) => {
  const { id } = req.params;          // el :id de la URL

  if (id === req.user.id) {
    return res.status(400).json({ error: "No podés eliminar tu propia cuenta." });
  }

  const [usuarios] = await db.query("SELECT id, role FROM users WHERE id = ?", [id]);
  const objetivo = usuarios[0];
  if (!objetivo) return res.status(404).json({ error: "El usuario no existe." });

  // Como nadie puede borrarse a sí mismo, siempre queda al menos un admin (el que está borrando)

  const [activas] = await db.query(
    "SELECT COUNT(*) AS total FROM reservations WHERE userId = ? AND status IN (?)",
    [id, ESTADOS_ACTIVOS]
  );
  if (activas[0].total > 0) {
    return res.status(400).json({
      error: `Tiene ${activas[0].total} reserva(s) activa(s). Cancelalas o finalizalas antes de eliminar la cuenta.`,
    });
  }

  // Las reservas viejas (finalizadas o canceladas) apuntan al usuario con una FOREIGN KEY,
  // así que hay que borrarlas primero o MySQL no deja borrar la cuenta.
  await db.query("DELETE FROM reservations WHERE userId = ?", [id]);
  await db.query("DELETE FROM users WHERE id = ?", [id]);
  res.json({ ok: true });
});

export default router;
