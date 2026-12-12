import express from "express";
import cors from "cors";

const app = express();          // app: el servidor. Todo lo que configuremos cuelga de acá

app.use(cors());                // deja que React (otro puerto) le haga pedidos
app.use(express.json());        // traduce el JSON que llega en los pedidos a un objeto de JS

// Ventanilla de prueba: GET /
app.get("/", (req, res) => {    // req: el pedido que llega · res: la respuesta que mandamos
  res.json({ mensaje: "API Hotel Aurora funcionando" });
});

const PORT = 3000;
app.listen(PORT, () => {        // arranca el servidor y se queda escuchando pedidos
  console.log(`API en http://localhost:${PORT}`);
});