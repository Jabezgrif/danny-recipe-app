'use client';
import { createContext, useContext, useEffect, useState } from "react";
import Parse from "@/lib/parseConfig";

const AuthContext = createContext<{
  user: Parse.User | null;
  setUser: (user: Parse.User | null) => void;
}>({
  user: null,
  setUser: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Parse.User | null>(null);

  useEffect(() => {
    Parse.User.currentAsync().then(setUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}