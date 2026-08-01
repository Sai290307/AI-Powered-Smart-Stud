"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  name: string;
  email: string;
  token: string;
}

interface LoginUserData {
  token: string;
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  user?: { id?: string; _id?: string; name?: string; email?: string };
}

interface AuthContextType {
  user: User | null;
  login: (userData: LoginUserData) => void;
  logout: () => void;
  isLoading: boolean;
  isError: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const storedUser = localStorage.getItem("userInfo");
        
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          
          // Optional: Validate token expiration
          if (parsedUser.token) {
            // You could add token validation here if needed
            setUser(parsedUser);
          } else {
            localStorage.removeItem("userInfo");
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        setIsError(true);
        localStorage.removeItem("userInfo");
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = (userData: LoginUserData) => {
    try {
      // Validate required fields
      if (!userData || !userData.token) {
        throw new Error("Invalid user data");
      }

      const userToStore: User = {
        id: userData.user?.id || userData.user?._id || userData.id || userData._id || "",
        name: userData.user?.name || userData.name || "",
        email: userData.user?.email || userData.email || "",
        token: userData.token
      };

      setUser(userToStore);
      localStorage.setItem("userInfo", JSON.stringify(userToStore));
      
      // Redirect to dashboard
      router.push("/dashboard");
      router.refresh(); // Refresh to trigger re-renders
    } catch (error) {
      console.error("Login error:", error);
      setIsError(true);
    }
  };

  const logout = () => {
    try {
      setUser(null);
      localStorage.removeItem("userInfo");
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, isError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  
  return context;
};
