"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { Session, User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

type UserRole = "customer" | "admin";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  role: UserRole | null;
  fullName: string | null;
  avatarUrl: string | null;
  signingOut: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error: any }>;
  signUpWithEmail: (email: string, password: string, metadata?: { full_name: string; phone: string }) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient());
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  // Guardar el usuario en un ref para evitar ciclos de render y dependencias circulares en useEffect
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  useEffect(() => {
    let active = true;

    const fetchProfile = async (userId: string) => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("role, full_name, avatar_url")
          .eq("id", userId)
          .single();

        if (active) {
          if (!error && data) {
            setRole(data.role as UserRole);
            setFullName(data.full_name);
            setAvatarUrl(data.avatar_url || null);
          } else {
            setRole("customer");
            setFullName(null);
            setAvatarUrl(null);
          }
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
        if (active) {
          setRole("customer");
          setFullName(null);
          setAvatarUrl(null);
        }
      }
    };

    const getSession = async () => {
      try {
        // Usamos getUser() para validar de forma segura el JWT en el servidor/API de Supabase
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          if (active) {
            setSession(null);
            setUser(null);
            setRole(null);
            setFullName(null);
            setAvatarUrl(null);
          }
        } else {
          const { data: { session } } = await supabase.auth.getSession();
          if (active) {
            setSession(session);
            setUser(user);
            await fetchProfile(user.id);
          }
        }
      } catch (err) {
        console.error("Error getting user session:", err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        try {
          const prevUser = userRef.current;
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          
          if (currentSession?.user) {
            await fetchProfile(currentSession.user.id);
          } else {
            setRole(null);
            setFullName(null);
            setAvatarUrl(null);
          }

          // Si el estado de sesión cambia (login/logout), forzamos refresco del router para limpiar caché de Next.js
          const userLoggedStateChanged = 
            (!prevUser && currentSession?.user) || (prevUser && !currentSession?.user);
            
          if (userLoggedStateChanged) {
            router.refresh();
          }
        } catch (err) {
          console.error("Error on auth state change:", err);
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [supabase, router]);

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUpWithEmail = async (email: string, password: string, metadata?: { full_name: string; phone: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata }
    });

    if (!error && data?.user && metadata) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: metadata.full_name,
        phone: metadata.phone,
        role: "customer"
      });
    }

    return { error };
  };

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const signOut = async () => {
    setSigningOut(true);
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setRole(null);
    setFullName(null);
    setAvatarUrl(null);
    setSigningOut(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        role,
        fullName,
        avatarUrl,
        signingOut,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de un AuthProvider");
  return context;
}