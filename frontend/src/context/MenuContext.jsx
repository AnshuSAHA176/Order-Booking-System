
import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
} from "react";

import axios from "axios";
//for development
import menuResponse from "../data/menu";

export const menuDataContext = createContext(null);

export default function MenuContext({ children }) {
  const [menuData, setMenuData] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Stores successfully loaded data. -> Cache Storing
  const menuDataRef = useRef(null);

  // Stores the ongoing API request. -> Request Tracking
  const requestRef = useRef(null);

  // API call and store the data in global context.
  const loadMenu = useCallback(async () => {
    // setMenuData(menuResponse.data);

    // return;

    
    //production code

    // 1. Return cached data if already loaded.
    if (menuDataRef.current !== null) {
      return menuDataRef.current;
    }

    // 2. Reuse an existing request.
    // If Axios is already fetching the menu, reuse that request.
    if (requestRef.current !== null) {
      return requestRef.current;
    }

    // 3. Start a new request.
    setIsLoading(true);
    setError(null);

    // Create an async request and store its Promise.
    const request = (async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/menu`
        );

        const data = response.data;

        // Store data in React state and internal cache.
        setMenuData(data);
        menuDataRef.current = data;

        return data;

      } catch (err) {

        const message =
          err.response?.data?.message || "Failed to load menu";

        console.log(message);
        setError(message);

        throw err;

      } finally {

        setIsLoading(false);
        requestRef.current = null;

      }
    })();

    // Store the ongoing request.
    requestRef.current = request;

    return request;

  }, []);

  return (
    <>
      <menuDataContext.Provider
        value={{
          menuData,
          isLoading,
          error,
          loadMenu,
        }}
      >
        {children}
      </menuDataContext.Provider>
    </>
  );
}

export function useMenu() {
  const context = useContext(menuDataContext);

  if (!context) {
    throw new Error("useMenu must be used inside MenuProvider");
  }

  return context;
}
