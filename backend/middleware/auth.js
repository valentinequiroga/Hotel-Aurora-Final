import jwt from "jsonwebtoken";

/*
  Middleware de seguridad. Un middleware es una función que corre ANTES de la ruta:
  si todo está bien llama a next() y el pedido sigue; si no, responde con un error y corta.

  Uso en las rutas:
    router.get("/mine", verificarToken, (req, res) => ...)              -> cualquier usuario logueado
    router.post("/", verificarToken, soloAdmin, (req, res) => ...)      -> solo administradores
*/

// ¿El pedido trae un token válido?
// El front lo manda en el header así:  Authorization: Bearer <token>
export function verificarToken(req, res, next) {
  const header = req.headers.authorization || "";
  const [tipo, token] = header.split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Tenés que iniciar sesión." });
  }

  try {
    // jwt.verify comprueba la firma con nuestro JWT_SECRET y que no esté vencido.
    // Si alguien modificó el token (por ejemplo, se cambió el rol a mano), la firma no coincide y falla.
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: datos.id, role: datos.role }; // las rutas que siguen pueden usar req.user
    next();
  } catch {
    return res.status(401).json({ error: "La sesión venció o no es válida. Volvé a iniciar sesión." });
  }
}

// ¿El token es de un admin? Siempre va DESPUÉS de verificarToken, porque usa req.user.
export function soloAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "No tenés permisos para esta acción." });
  }
  next();
}
