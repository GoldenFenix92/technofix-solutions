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
  signUpWithEmail: (email: string, password: string, metadata?: { full_name: string; phone: string }) => Promise<{ data?: any, error: any }>;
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

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    let active = true;

    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (active) {
          setSession(session);
          setUser(session?.user ?? null);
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
          
          if (active) {
            setSession(currentSession);
            setUser(currentSession?.user ?? null);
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

  // Cargar datos de perfil en un useEffect independiente para evitar deadlocks y bloqueos durante el flujo de auth
  useEffect(() => {
    let active = true;

    if (!user) {
      setRole(null);
      setFullName(null);
      setAvatarUrl(null);
      return;
    }

    const loadProfile = async () => {
      try {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("role, full_name, avatar_url")
          .eq("id", user.id)
          .single();

        if (active) {
          if (!profileError && profileData) {
            setRole(profileData.role as UserRole);
            setFullName(profileData.full_name);
            setAvatarUrl(profileData.avatar_url || null);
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

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.id, supabase]);

  const signInWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && data?.user) {
      if (!data.user.email_confirmed_at) {
        await supabase.auth.signOut();
        return { error: { message: "Debes verificar tu correo electrónico antes de iniciar sesión. Hemos enviado un enlace de confirmación a tu correo." } };
      }
    }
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

    return { data, error };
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