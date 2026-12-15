# Hotel Aurora – Sitio de reservas y gestión hotelera

Aplicación web para un hotel con reservas online. Los huéspedes reservan habitaciones y consultan sus reservas, y el personal de recepción gestiona todo desde un panel de administración.
Proyecto grupal de **Plataformas de Desarrollo** en la Escuela Da Vinci (Buenos Aires).

El proyecto tiene dos partes separadas:

- **`frontend/`**: aplicación en React, desarrollada durante la cursada (TP).
- **`backend/`**: API REST con Node.js, Express y MySQL, desarrollada para el final. El frontend obtiene y guarda toda la información a través de esta API.

## Tecnologías

**Frontend**
- React (componentes funcionales y hooks) con Vite
- React Router y Context API (`AuthContext`, `DataContext`)
- Tailwind CSS, react-toastify, lucide-react
- `src/services/api.js`: una única función `fetch` que envía el access token en cada pedido

**Backend**
- Node.js y Express 5
- MySQL (`mysql2`, con un pool de conexiones)
- Autenticación con access tokens **JWT** (`jsonwebtoken`)
- Contraseñas encriptadas con **bcrypt** (`bcryptjs`)
- `dotenv` para la configuración y `cors` para que el frontend (en otro puerto) pueda usar la API

## Usuarios y seguridad

Hay dos tipos de usuario:

| Rol | Cómo se crea la cuenta | Qué puede hacer |
|---|---|---|
| **Huésped** (`huesped`) | Se registra desde el sitio | Buscar disponibilidad, reservar con servicios extra, ver y cancelar sus propias reservas |
| **Administrador** (recepción) | Lo da de alta otro administrador desde el panel | Panel de métricas, grilla de ocupación, gestión de habitaciones, reservas y usuarios |

Sin iniciar sesión se pueden ver el inicio y las habitaciones. Para reservar hay que ingresar.

Cómo funciona la protección:
1. `POST /auth/login` verifica la contraseña con bcrypt y devuelve un **access token** (válido por 8 horas) con el id y el rol del usuario.
2. El frontend guarda el token y `api.js` lo envía en cada pedido: `Authorization: Bearer <token>`.
3. En la API, el middleware **`verificarToken`** rechaza los pedidos sin un token válido (**401**) y **`soloAdmin`** rechaza a quien no es administrador (**403**).
4. El servidor nunca confía en el rol o el id de usuario que manda el frontend: siempre los toma del token.

## Rutas de la API

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/register` | Público: crea una cuenta de huésped |
| POST | `/auth/login` | Público: devuelve el token y el usuario |
| GET | `/auth/me` | Con sesión: usuario del token |
| GET | `/users` | Administrador |
| POST | `/users` | Administrador: crea otro administrador |
| DELETE | `/users/:id` | Administrador: solo si el usuario no tiene reservas activas |
| GET | `/rooms`, `/rooms/:id` | Público |
| POST | `/rooms` | Administrador |
| PUT | `/rooms/:id` | Administrador |
| DELETE | `/rooms/:id` | Administrador: solo si la habitación no tiene reservas |
| GET | `/reservations/busy` | Público: fechas ocupadas, para calcular la disponibilidad |
| GET | `/reservations/mine` | Huésped: solo sus propias reservas |
| POST | `/reservations` | Huésped: verifica que la habitación esté libre en esas fechas |
| PATCH | `/reservations/:id/cancel` | Huésped: solo las propias y antes del check-in |
| GET | `/reservations` | Administrador |
| PATCH | `/reservations/:id/status` | Administrador |

`backend/pruebas.http` tiene pedidos listos para probar la API (extensión REST Client de VS Code).

## Cómo ejecutarlo

**Requisitos:** Node.js y MySQL (por ejemplo, XAMPP con phpMyAdmin).

### 1. Base de datos
1. Iniciá MySQL (en XAMPP, *Start* en Apache y MySQL).
2. En phpMyAdmin (`http://localhost/phpmyadmin`), creá una base llamada `hotel_aurora` con el cotejamiento `utf8mb4_general_ci`.
3. Entrá a la pestaña **SQL**, pegá el contenido de `backend/database.sql` y tocá *Continuar*. Esto crea las tablas y carga los datos de ejemplo.

> Las reservas de ejemplo se crean con fechas relativas al día en que se ejecuta el SQL. Conviene volver a ejecutarlo antes de una demostración, para que la grilla de ocupación muestre reservas actuales.

### 2. Backend
```bash
cd backend
cp .env.example .env     # en Windows: copy .env.example .env
npm install
npm run dev
```
Completá el `.env` con tus datos de MySQL y cualquier texto largo y secreto en `JWT_SECRET`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=hotel_aurora
JWT_SECRET=cualquier-texto-largo-y-secreto
```
La API queda en `http://localhost:3000`.

### 3. Frontend
En otra terminal:
```bash
cd frontend
npm install
npm run dev
```
Abrí la dirección que muestra la terminal (normalmente `http://localhost:5173`). El backend tiene que estar corriendo al mismo tiempo.

### Cuentas de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `recepcion@aurora.com` | `admin123` |
| Huésped | `lucia@mail.com` | `lucia123` |
| Huésped | `martin@mail.com` | `martin123` |
| Huésped | `carla@mail.com` | `carla123` |

## Equipo y aportes

### Final (API)

**Abril Gullotta – Usuarios y seguridad**
- Registro e inicio de sesión (`/auth`), contraseñas encriptadas con bcrypt y access tokens JWT
- Middleware `verificarToken` y `soloAdmin`, que usan todas las rutas protegidas
- Gestión de usuarios para administradores (`/users`): listar, dar de alta administradores y eliminar cuentas
- Frontend: `services/api.js` y `AuthContext` conectados a la API (la sesión se mantiene al recargar la página)

**Valentina Quiroga – Habitaciones**
- API de habitaciones (`/rooms`): listado y detalle públicos; alta, edición y baja para administradores
- Frontend: listado de habitaciones y pantalla de habitaciones del panel conectados a la API
- `pruebas.http` con pedidos para probar las rutas y su seguridad

**Franco Di Giovanni – Reservas**
- API de reservas (`/reservations`): reserva con control de disponibilidad, "Mis reservas", cancelación, listado y cambio de estado para administradores
- Frontend: reserva, "Mis reservas", reservas del panel, grilla de ocupación y panel de recepción conectados a la API

### Cursada (frontend, TP)

**Valentina Quiroga – Panel de administración**
- **Grilla de ocupación:** calendario de 90 días que muestra qué habitaciones están reservadas cada día, con bloques de color según el estado, nombre del huésped y referencias de estados. Los nombres de las habitaciones quedan fijos mientras los días se desplazan en horizontal.
- **Gestión de reservas:** tabla con todas las reservas, filtro por estado y acciones para confirmar o cancelar.
- **Gestión de habitaciones:** tabla con tipo, capacidad, precio por noche y estado; activar y desactivar habitaciones; edición en un formulario modal reutilizable (`Modal` con portales de React + `RoomForm`); no se puede borrar una habitación con reservas activas.
- **Componentes reutilizables:** `Modal` y `StatCard` para las métricas del panel, además de etiquetas de estado, estados hover y estilos consistentes con Tailwind.

**Abril Gullotta – Base del proyecto, cuentas y roles:** estructura inicial del proyecto, autenticación y roles de usuario (administrador y huésped).

**Franco Di Giovanni – Experiencia del huésped:** catálogo de habitaciones, flujo de reserva y "Mis reservas".
