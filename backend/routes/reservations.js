import { Router } from "express";
import db from "../db.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";
import { generarId } from "../helpers.js";

const router = Router();

const ESTADOS_ACTIVOS = ["pendiente", "confirmada", "checkin"];

const EXTRAS = {
  "desayuno":      { precio: 6500,  porPersonaNoche: true },
  "late-checkout": { precio: 18000, porPersonaNoche: false },
  "traslado":      { precio: 15000, porPersonaNoche: false },
};

const CAMBIOS_PERMITIDOS = {
  pendiente:  ["confirmada", "cancelada"],
  confirmada: ["checkin", "cancelada"],
  checkin:    ["finalizada"],
  finalizada: [],
  cancelada:  [],
};

const hoy = () => new Date().toLocaleDateString("en-CA");

const esFecha = (texto) =>
  typeof texto === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(texto) &&
  !Number.isNaN(Date.parse(texto)) &&
  new Date(texto).toISOString().startsWith(texto);

const formatear = (r) => ({
  ...r,
  extras: typeof r.extras === "string" ? JSON.parse(r.extras) : r.extras ?? [],
});

const buscarPorId = async (id) => {
  const [filas] = await db.query("SELECT * FROM reservations WHERE id = ?", [id]);
  return filas[0] ? formatear(filas[0]) : null;
};


router.get("/busy", async (req, res) => {
  const [filas] = await db.query(
    "SELECT id, roomId, checkIn, checkOut, status FROM reservations WHERE status IN (?)",
    [ESTADOS_ACTIVOS]
  );
  res.json(filas);
});


router.get("/mine", verificarToken, async (req, res) => {
  const [filas] = await db.query(
    "SELECT * FROM reservations WHERE userId = ? ORDER BY checkIn",
    [req.user.id]
  );
  res.json(filas.map(formatear));
});


router.get("/", verificarToken, soloAdmin, async (req, res) => {
  const [filas] = await db.query("SELECT * FROM reservations ORDER BY checkIn");
  res.json(filas.map(formatear));
});



router.post("/", verificarToken, async (req, res) => {
  if (req.user.role !== "huesped") {
    return res.status(403).json({ error: "Solo los huéspedes pueden reservar." });
  }

  const { roomId, checkIn, checkOut, extras = [] } = req.body ?? {};
  const guests = Number(req.body?.guests);

  if (!roomId || !esFecha(checkIn) || !esFecha(checkOut)) {
    return res.status(400).json({ error: "Elegí la habitación y las fechas de llegada y salida." });
  }
  if (checkIn < hoy()) {
    return res.status(400).json({ error: "La llegada no puede ser anterior a hoy." });
  }
  if (checkOut <= checkIn) {
    return res.status(400).json({ error: "La salida tiene que ser posterior a la llegada." });
  }
  if (!Array.isArray(extras) || !extras.every((id) => Object.hasOwn(EXTRAS, id))) {
    return res.status(400).json({ error: "Hay un servicio extra que no existe." });
  }

  const [habitaciones] = await db.query("SELECT * FROM rooms WHERE id = ?", [roomId]);
  const room = habitaciones[0];
  if (!room || !room.active) {
    return res.status(404).json({ error: "La habitación no está disponible." });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > room.capacity) {
    return res.status(400).json({ error: `Esta habitación admite de 1 a ${room.capacity} huéspedes.` });
  }

  const [ocupadas] = await db.query(
    "SELECT id FROM reservations WHERE roomId = ? AND status IN (?) AND checkIn < ? AND checkOut > ?",
    [roomId, ESTADOS_ACTIVOS, checkOut, checkIn]
  );
  if (ocupadas.length > 0) {
    return res.status(409).json({ error: "La habitación ya no está disponible en esas fechas." });
  }

  const noches = (Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000;
  const extrasUnicos = [...new Set(extras)];
  const totalExtras = extrasUnicos.reduce((suma, id) => {
    const { precio, porPersonaNoche } = EXTRAS[id];
    return suma + (porPersonaNoche ? precio * guests * noches : precio);
  }, 0);
  const total = room.pricePerNight * noches + totalExtras;

  const id = generarId("res");
  await db.query(
    `INSERT INTO reservations (id, userId, roomId, checkIn, checkOut, guests, extras, total, status, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendiente', CURDATE())`,
    [id, req.user.id, roomId, checkIn, checkOut, guests, JSON.stringify(extrasUnicos), total]
  );

  res.status(201).json(await buscarPorId(id));
});


router.patch("/:id/cancel", verificarToken, async (req, res) => {
  const reserva = await buscarPorId(req.params.id);
  if (!reserva || reserva.userId !== req.user.id) {
    return res.status(404).json({ error: "La reserva no existe." });
  }
  if (!["pendiente", "confirmada"].includes(reserva.status) || reserva.checkIn <= hoy()) {
    return res.status(400).json({ error: "Esta reserva ya no se puede cancelar." });
  }
  await db.query("UPDATE reservations SET status = 'cancelada' WHERE id = ?", [reserva.id]);
  res.json({ ...reserva, status: "cancelada" });
});


router.patch("/:id/status", verificarToken, soloAdmin, async (req, res) => {
  const { status } = req.body ?? {};
  const reserva = await buscarPorId(req.params.id);
  if (!reserva) return res.status(404).json({ error: "La reserva no existe." });

  if (!CAMBIOS_PERMITIDOS[reserva.status]?.includes(status)) {
    return res.status(400).json({ error: `No se puede pasar de "${reserva.status}" a "${status}".` });
  }
  await db.query("UPDATE reservations SET status = ? WHERE id = ?", [status, reserva.id]);
  res.json({ ...reserva, status });
});

export default router;