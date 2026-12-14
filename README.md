# Hotel Aurora – Hotel Management Web App

Hotel management web application with online booking. Guests can book rooms and check their reservations, and the hotel staff manage everything from an admin panel.
Team project for **Development Platforms** at Escuela Da Vinci (Buenos Aires).

The project has two separate parts:

- **`frontend/`** – React app (built during the course, TP).
- **`backend/`** – REST API with Node.js, Express and MySQL (final exam). The frontend gets and saves all its data through this API.

## Tech stack

**Frontend**
- React (functional components + hooks) with Vite
- React Router, Context API (`AuthContext`, `DataContext`)
- Tailwind CSS, react-toastify, lucide-react
- `src/services/api.js`: a single `fetch` wrapper that sends the access token on every request

**Backend**
- Node.js + Express 5
- MySQL (`mysql2`, connection pool)
- Authentication with **JWT** access tokens (`jsonwebtoken`)
- Passwords hashed with **bcrypt** (`bcryptjs`)
- `dotenv` for configuration, `cors` so the frontend (another port) can call the API

## Users and security

There are two kinds of users:

| Role | How the account is created | What they can do |
|---|---|---|
| **Guest** (`huesped`) | Signs up from the website | Search availability, book rooms with extras, see and cancel their own reservations |
| **Admin** (front desk) | Created by another admin from the panel | Dashboard, occupancy grid, manage rooms, reservations and users |

Without an account, anyone can see the home page and the rooms. To book, you have to log in.

How the protection works:
1. `POST /auth/login` checks the password with bcrypt and returns an **access token** (valid for 8 hours) with the user's id and role.
2. The frontend saves the token and `api.js` sends it in every request: `Authorization: Bearer <token>`.
3. On the API, the middleware **`verificarToken`** rejects requests without a valid token (**401**), and **`soloAdmin`** rejects requests from users who are not admins (**403**).
4. The server never trusts the role or the user id sent by the frontend: it always takes them from the token.

## API endpoints

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | Public – creates a guest account |
| POST | `/auth/login` | Public – returns token + user |
| GET | `/auth/me` | Logged in – user of the token |
| GET | `/users` | Admin |
| POST | `/users` | Admin – creates another admin |
| DELETE | `/users/:id` | Admin – only if the user has no active reservations |
| GET | `/rooms`, `/rooms/:id` | Public |
| POST | `/rooms` | Admin |
| PUT | `/rooms/:id` | Admin |
| DELETE | `/rooms/:id` | Admin – only if the room has no reservations |
| GET | `/reservations/busy` | Public – booked dates, to check availability |
| GET | `/reservations/mine` | Guest – only their own reservations |
| POST | `/reservations` | Guest – checks the room is free on those dates |
| PATCH | `/reservations/:id/cancel` | Guest – only their own, before check-in |
| GET | `/reservations` | Admin |
| PATCH | `/reservations/:id/status` | Admin |

`backend/pruebas.http` has ready-made requests to try the API (REST Client extension for VS Code).

## How to run

**Requirements:** Node.js and MySQL (for example, XAMPP with phpMyAdmin).

### 1. Database
1. Start MySQL (XAMPP → *Start* on Apache and MySQL).
2. In phpMyAdmin (`http://localhost/phpmyadmin`), create a database called `hotel_aurora` with collation `utf8mb4_general_ci`.
3. Open the **SQL** tab, paste the content of `backend/database.sql` and click *Continuar*. This creates the tables and the sample data.

> The sample reservations are created with dates relative to the day you run the SQL. Run it again before a demo so the occupancy grid shows current bookings.

### 2. Backend
```bash
cd backend
cp .env.example .env     # on Windows: copy .env.example .env
npm install
npm run dev
```
Fill in `.env` with your MySQL data and any long secret text in `JWT_SECRET`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=hotel_aurora
JWT_SECRET=any-long-secret-text
```
The API runs at `http://localhost:3000`.

### 3. Frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the local URL shown in the terminal (usually `http://localhost:5173`). The backend has to be running at the same time.

### Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | `recepcion@aurora.com` | `admin123` |
| Guest | `lucia@mail.com` | `lucia123` |
| Guest | `martin@mail.com` | `martin123` |
| Guest | `carla@mail.com` | `carla123` |

## Team & contributions

### Final exam (API)

**Abril Gullotta – Users and security**
- Sign up and login (`/auth`), passwords hashed with bcrypt, JWT access tokens
- `verificarToken` and `soloAdmin` middleware, used by every protected route
- User management for admins (`/users`): list, create new admins and delete accounts
- Frontend: `services/api.js` and `AuthContext` working with the API (session kept after reloading the page)

**Valentina Quiroga – Rooms**
- Rooms API (`/rooms`): public list and detail, create, edit and delete for admins
- Frontend: room list and admin rooms page working with the API
- `pruebas.http` with requests to test the routes and their security

**Franco Di Giovanni – Reservations**
- Reservations API (`/reservations`): booking with availability check, "my reservations", cancellation, admin list and status changes
- Frontend: booking flow, "My reservations", admin reservations, occupancy grid and dashboard working with the API

### Course project (frontend, TP)

**Valentina Quiroga – Admin panel**
- **Occupancy grid:** 90-day calendar view showing which rooms are booked each day, with color-coded reservation blocks by status, guest names and a status legend. Room names stay fixed while the days scroll horizontally.
- **Reservations management:** table with all bookings, status filter, and actions to confirm or cancel a reservation.
- **Rooms management:** table with type, capacity, price per night and status; activate / deactivate rooms; edit rooms in a reusable modal form (`Modal` with React portals + `RoomForm`); a room can't be deleted if it has active reservations.
- **Reusable UI components:** `Modal` and `StatCard` for dashboard metrics, plus status badges, hover states and consistent styling with Tailwind.

**Abril Gullotta – Project base, accounts and roles:** project setup, authentication and user roles (admin / guest).

**Franco Di Giovanni – Guest side:** room browsing, booking flow and "My reservations".
