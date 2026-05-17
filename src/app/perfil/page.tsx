"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function PerfilPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading) return <p className="text-center mt-20">Cargando...</p>;
  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto mt-20 p-8 bg-bg-secondary border border-border-neon rounded-2xl shadow-neon-mint">
      <h1 className="text-2xl font-bold font-mono text-accent-mint">Mi Perfil</h1>
      <div className="mt-6 space-y-3 text-text-primary">
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>ID:</strong> {user.id}</p>
        <p><strong>Último acceso:</strong> {new Date(user.last_sign_in_at!).toLocaleString()}</p>
      </div>
    </div>
  );
}