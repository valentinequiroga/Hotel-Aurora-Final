import "dotenv/config";          // primero que nada: carga el .env (DB_*, JWT_SECRET)
import express from "express";
import cors from "cors";
import db from "./db.js";
import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";
import roomsRoutes from "./routes/rooms.js";

if (!process.env.JWT_SECRET) {
  console.error("Falta JWT_SECRET en el .env (mirá .env.example)");
  process.exit(1);
}

const app = express();          // app: el servidor. Todo lo que configuremos cuelga de acá

app.use(cors());                // deja que React (otro puerto) le haga pedidos
app.use(express.json());        // traduce el JSON que llega en los pedidos a un objeto de JS

// Ventanilla de prueba: GET /
app.get("/", (req, res) => {    // req: el pedido que llega · res: la respuesta que mandamos
  res.json({ mensaje: "API Hotel Aurora funcionando" });
});

// Ventanilla de prueba: ¿llega a la base?
app.get("/test-db", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM rooms");  // rows: las filas que devuelve MySQL
  res.json(rows);
});

// Rutas de la API: cada archivo maneja todo lo que empieza con ese prefijo
app.use("/auth", authRoutes);   // /auth/register, /auth/login, /auth/me
app.use("/users", usersRoutes); // /users (solo admin)
app.use("/rooms", roomsRoutes); // /rooms, /rooms/:id (B)
//C agrega acá:  app.use("/reservations", reservationsRoutes)

// Si alguna ruta falla (por ejemplo, se cae MySQL), Express 5 manda el error acá
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
});

const PORT = 3000;
app.listen(PORT, () => {        // arranca el servidor y se queda escuchando pedidos
  console.log(`API en http://localhost:${PORT}`);
});
