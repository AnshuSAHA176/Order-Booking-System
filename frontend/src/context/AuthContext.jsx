import { createContext, useContext, useState } from "react";
import axios from "axios";
import ROLE_HASHES from "../hook/roleHash.js";

const authDataContext = createContext(null);

export function AuthContext({ children }) {
  const [user, setUser] = useState(null);

  //lazy initializer. -> when the all the state initalize that time call but every small state update not invoke this it reduce Unnecessary reads
  const [hashRole, setHashRole] = useState(() => {
    return localStorage.getItem("role");
  });

  // Login
  const login = async (email, password) => {
    const response = await axios.post(
      `${import.meta.env.VITE_BASE_URL}/auth/login`,
      {
        email,
        password,
      },
      {
        timeout: 15000,
        withCredentials: true,
      },
    );

    const { user: userData } = response.data;

    if (!userData?.id || !userData?.role) {
      throw new Error("Invalid login response from server.");
    }

    // Map backend role to frontend role hash
    const roleHash = ROLE_HASHES[userData.role];

    if (!roleHash) {
      throw new Error("Unsupported user role.");
    }

    // Store only the role hash
    localStorage.setItem("role", roleHash);

    setUser(userData);
    setHashRole(roleHash);

    return userData;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("role");

    setHashRole(null);
    setUser(null);
  };

  return (
    <authDataContext.Provider
      value={{
        user,
        hashRole,
        login,
        logout,
      }}
    >
      {children}
    </authDataContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(authDataContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
