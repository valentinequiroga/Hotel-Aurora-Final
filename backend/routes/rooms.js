import { Router } from "express";
import db from "../db.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";

const router = Router();   // router: un "mini servidor" solo para las rutas de habitaciones

// MySQL devuelve amenities como texto y active como 1/0.
// Esta función deja cada habitación como la espera el front.
const formatearHabitacion = (habitacion) => ({
  ...habitacion,                                  // copia todos los campos tal cual
  amenities:
    typeof habitacion.amenities === "string"
      ? JSON.parse(habitacion.amenities)          // texto → lista
      : habitacion.amenities ?? [],               // si ya es lista (o viene vacío), la deja
  active: Boolean(habitacion.active),             // 1 → true · 0 → false
});

// GET /rooms → todas las habitaciones
router.get("/", async (req, res) => {
  const [filas] = await db.query("SELECT * FROM rooms ORDER BY number");
  res.json(filas.map(formatearHabitacion));
});

// GET /rooms/:id → una sola habitación (ej: /rooms/r-101)
router.get("/:id", async (req, res) => {
  const { id } = req.params;                    // id: lo que vino en la URL después de /rooms/
  const [filas] = await db.query("SELECT * FROM rooms WHERE id = ?", [id]);

  if (filas.length === 0) {                     // no encontró ninguna con ese id
    return res.status(404).json({ error: "Habitación no encontrada." });
  }

  res.json(formatearHabitacion(filas[0]));      // filas[0]: la única que encontró
});

// POST /rooms → crear una habitación (solo admin)
router.post("/", verificarToken, soloAdmin, async (req, res) => {
  const { number, name, type, capacity, beds, pricePerNight, size, active, description, amenities, image } = req.body;

  // Datos obligatorios
  if (!number || !name || !type || !capacity || !pricePerNight) {
    return res.status(400).json({ error: "Faltan datos: número, nombre, tipo, capacidad y precio son obligatorios." });
  }

  // No puede haber dos habitaciones con el mismo número
  const [existentes] = await db.query("SELECT id FROM rooms WHERE number = ?", [number]);
  if (existentes.length > 0) {
    return res.status(409).json({ error: `Ya existe la habitación ${number}.` });
  }

  const id = `r-${number}`;   // mismo formato que el seed: la 101 es "r-101"

  await db.query(
    `INSERT INTO rooms (id, number, name, type, capacity, beds, pricePerNight, size, active, description, amenities, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, String(number), name, type, capacity,
      beds ?? "", pricePerNight, size ?? null, active ?? true,
      description ?? "", JSON.stringify(amenities ?? []), image ?? "",
    ]
  );

  // Devolvemos la habitación recién creada, ya formateada
  const [filas] = await db.query("SELECT * FROM rooms WHERE id = ?", [id]);
  res.status(201).json(formatearHabitacion(filas[0]));
});

// PUT /rooms/:id → editar una habitación (solo admin)
router.put("/:id", verificarToken, soloAdmin, async (req, res) => {
  const { id } = req.params;

  const [filas] = await db.query("SELECT * FROM rooms WHERE id = ?", [id]);
  if (filas.length === 0) {
    return res.status(404).json({ error: "Habitación no encontrada." });
  }

  const actual = formatearHabitacion(filas[0]);
  const nueva = { ...actual, ...req.body, id };   // lo que no vino queda igual · el id no se cambia

  // Si cambió el número, que no lo tenga otra habitación
  if (String(nueva.number) !== actual.number) {
    const [repetidas] = await db.query(
      "SELECT id FROM rooms WHERE number = ? AND id <> ?",
      [nueva.number, id]
    );
    if (repetidas.length > 0) {
      return res.status(409).json({ error: `Ya existe la habitación ${nueva.number}.` });
    }
  }

  await db.query(
    `UPDATE rooms
     SET number = ?, name = ?, type = ?, capacity = ?, beds = ?, pricePerNight = ?,
         size = ?, active = ?, description = ?, amenities = ?, image = ?
     WHERE id = ?`,
    [
      String(nueva.number), nueva.name, nueva.type, nueva.capacity, nueva.beds,
      nueva.pricePerNight, nueva.size, nueva.active, nueva.description,
      JSON.stringify(nueva.amenities ?? []), nueva.image ?? "", id,
    ]
  );

  const [actualizada] = await db.query("SELECT * FROM rooms WHERE id = ?", [id]);
  res.json(formatearHabitacion(actualizada[0]));
});

// DELETE /rooms/:id → borrar una habitación (solo admin)
router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
  const { id } = req.params;

  const [filas] = await db.query("SELECT id FROM rooms WHERE id = ?", [id]);
  if (filas.length === 0) {
    return res.status(404).json({ error: "Habitación no encontrada." });
  }

  // Si tiene reservas, no se puede borrar: se pierde el historial
  const [reservas] = await db.query("SELECT id FROM reservations WHERE roomId = ?", [id]);
  if (reservas.length > 0) {
    return res.status(409).json({
      error: "La habitación tiene reservas. En vez de borrarla, desactivala (active: false).",
    });
  }

  await db.query("DELETE FROM rooms WHERE id = ?", [id]);
  res.json({ mensaje: "Habitación eliminada." });
});

export default router;