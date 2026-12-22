import { createContext, useContext, useState } from "react";
import { clearSession, getSavedUser, login, saveSession, signup } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser());

  async function doSignup(name, email, password) {
    const { token, user } = await signup(name, email, password);
    saveSession(token, user);
    setUser(user);
  }
  async function doLogin(email, password) {
    const { token, user } = await login(email, password);
    saveSession(token, user);
    setUser(user);
  }
  function logout() {
    clearSession();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signup: doSignup, login: doLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
