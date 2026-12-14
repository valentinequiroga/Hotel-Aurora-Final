import { createContext, useContext, useState, useEffect } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { STORAGE_KEYS } from "../data/constants";
import { seedRooms, getSeedReservations } from "../data/seeds";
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
  const [reservations, setReservations] = useLocalStorage(
    STORAGE_KEYS.RESERVATIONS,
    getSeedReservations
  );

  const getRoomById = (id) => rooms.find((room) => room.id === id);

  const getReservationsByUser = (userId) =>
    reservations.filter((reservation) => reservation.userId === userId);

  // Vuelve todo al estado inicial (útil para la demo del día de la entrega)
  const resetDemoData = () => {
    setRooms(seedRooms);
    setReservations(getSeedReservations());
    localStorage.removeItem(TOKEN_KEY); // cierra la sesión (los usuarios ahora viven en la base)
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
