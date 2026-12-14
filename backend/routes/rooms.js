import { Router } from "express";
import db from "../db.js";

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

export default router;