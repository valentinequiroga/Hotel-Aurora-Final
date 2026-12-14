import { createContext, useCallback, useContext, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { ROLES, STORAGE_KEYS } from "../data/constants";
import { seedRooms } from "../data/seeds";
import { api, TOKEN_KEY } from "../services/api";


const DataContext = createContext();

export function DataProvider({ children }) {
  const [rooms, setRooms] = useLocalStorage(STORAGE_KEYS.ROOMS, seedRooms);
  const [reservations, setReservations] = useState([]);
  const ultimoPedido = useRef(0);


  const cargarReservas = useCallback(async (user) => {
    const pedido = ++ultimoPedido.current;
    let lista = [];

    if (user?.role === ROLES.ADMIN) {
      const todas = await api("/reservations");
      if (todas.ok) lista = todas.data;
      else toast.error(todas.error);
    } else {
      const ocupadas = await api("/reservations/busy");
      if (!ocupadas.ok) toast.error(ocupadas.error);

      const mias = user ? await api("/reservations/mine") : null;
      if (mias && !mias.ok) toast.error(mias.error);

      const propias = mias?.ok ? mias.data : [];
      const idsPropios = new Set(propias.map((r) => r.id));
      const ajenas = ocupadas.ok ? ocupadas.data.filter((r) => !idsPropios.has(r.id)) : [];
      lista = [...propias, ...ajenas];
    }

    if (pedido === ultimoPedido.current) setReservations(lista);
  }, []);

  const getRoomById = (id) => rooms.find((room) => room.id === id);

  const getReservationsByUser = (userId) =>
    reservations.filter((reservation) => reservation.userId === userId);

  const resetDemoData = () => {
    setRooms(seedRooms);
    localStorage.removeItem(TOKEN_KEY);
    window.location.assign("/");
  };

  return (
    <DataContext.Provider
      value={{
        rooms,
        setRooms,
        reservations,
        setReservations,
        cargarReservas,
        getRoomById,
        getReservationsByUser,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);