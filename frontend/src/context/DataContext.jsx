import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { ROLES } from "../data/constants";
import { seedRooms } from "../data/seeds";
import { api, TOKEN_KEY } from "../services/api";


const DataContext = createContext();

export function DataProvider({ children }) {
  const [rooms, setRooms] = useState([]);              // arranca vacía hasta que responda la API
  const [loadingRooms, setLoadingRooms] = useState(true);

  // Pide las habitaciones a la API (GET /rooms)
  const loadRooms = async () => {
    const result = await api("/rooms");
    if (result.ok) setRooms(result.data);
    setLoadingRooms(false);
  };

  useEffect(() => {
    loadRooms();                                       // se ejecuta una vez, cuando arranca la app
  }, []);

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
        loadingRooms,
        loadRooms,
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