import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useData } from "./DataContext";
import { ACTIVE_STATUSES, ROLES } from "../data/constants";
import { api, TOKEN_KEY } from "../services/api";


/*
  AuthContext: sesión, roles y usuarios, todo contra la API.

  En cualquier componente:
    const { user, isLoggedIn, isAdmin, login, logout } = useAuth();

  login, register, createAdmin y deleteUser son async (esperan a la API):
    const result = await login(email, password);
  y devuelven { ok: true } o { ok: false, error: "mensaje" }, igual que antes.

  La sesión es el token que devuelve la API, guardado en localStorage.
  api.js lo lee de ahí y lo manda en cada pedido.
*/

const AuthContext = createContext();

const saveToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export function AuthProvider({ children }) {
  const { reservations } = useData();

  const [user, setUser] = useState(null);
  // Si hay un token guardado, arrancamos "cargando" hasta que la API confirme quién es
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const [users, setUsers] = useState([]); // lista para el admin (sin contraseñas)

  const isLoggedIn = Boolean(user);
  const isAdmin = user?.role === ROLES.ADMIN;

  // Al abrir o recargar la página: si hay token, le preguntamos a la API de quién es.
  // Si venció o la cuenta ya no existe, cerramos la sesión.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    api("/auth/me").then((result) => {
      if (result.ok) setUser(result.data);
      else saveToken(null);
      setLoading(false);
    });
  }, []);

  const startSession = ({ token, user: loggedUser }) => {
    saveToken(token); // se guarda ya mismo, para que el próximo pedido lo lleve
    setUser(loggedUser);
  };

  const login = async (email, password) => {
    const result = await api("/auth/login", { method: "POST", body: { email, password } });
    if (!result.ok) return result;
    startSession(result.data);
    return { ok: true, user: result.data.user };
  };

  const register = async ({ name, email, phone, password }) => {
    const result = await api("/auth/register", {
      method: "POST",
      body: { name, email, phone, password },
    });
    if (!result.ok) return result;
    startSession(result.data);
    return { ok: true, user: result.data.user };
  };

  const logout = () => {
    saveToken(null);
    setUser(null);
    setUsers([]);
  };

  // ---------- Gestión de usuarios (solo admin) ----------

  const reloadUsers = useCallback(async () => {
    const result = await api("/users");
    if (result.ok) setUsers(result.data);
    return result;
  }, []);

  // Cuando entra un admin, traemos la lista de usuarios
  useEffect(() => {
    if (isAdmin) reloadUsers();
  }, [isAdmin, reloadUsers]);

  const countActiveReservations = (userId) =>
    reservations.filter((r) => r.userId === userId && ACTIVE_STATUSES.includes(r.status)).length;

  // Alta de un empleado de recepción: la cuenta se crea directamente como admin.
  // (No hay cambio de rol: los huéspedes siempre son huéspedes.)
  const createAdmin = async ({ name, email, phone, password }) => {
    const result = await api("/users", { method: "POST", body: { name, email, phone, password } });
    if (result.ok) setUsers((prev) => [...prev, result.data]);
    return result;
  };

  // Las reglas (no borrarse a uno mismo, sin reservas activas) las valida la API

  const deleteUser = async (userId) => {
    const result = await api(`/users/${userId}`, { method: "DELETE" });
    if (result.ok) setUsers((prev) => prev.filter((u) => u.id !== userId));
    return result;
  };

  const getUserById = (id) => users.find((u) => u.id === id);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLoggedIn,
        isAdmin,
        login,
        logout,
        register,
        users,
        reloadUsers,
        getUserById,
        createAdmin,
        deleteUser,
        countActiveReservations,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
