"use client";

import { useEffect, useState, useCallback } from "react";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import { Edit, Search, Shield, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/context/ToastContext";

interface Profile {
  id: string;
  full_name: string | null;
  role: "customer" | "admin";
  created_at: string;
}

export default function AdminUsuarios() {
  const { addToast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({ full_name: "", role: "customer" as "customer" | "admin" });
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const fetchProfiles = useCallback(async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setProfiles(data as Profile[]);
    }
  }, [supabase]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const handleOpenEdit = (profile: Profile) => {
    setEditingProfile(profile);
    setForm({
      full_name: profile.full_name ?? "",
      role: profile.role,
    });
    setShowEditForm(true);
  };

  const handleCloseEdit = () => {
    setShowEditForm(false);
    setEditingProfile(null);
  };

  const handleSave = async () => {
    if (!editingProfile) return;
    setLoading(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name || null,
        role: form.role,
      })
      .eq("id", editingProfile.id);

    if (!error) {
      await fetchProfiles();
      handleCloseEdit();
      addToast("Perfil de usuario actualizado con éxito", "success");
    } else {
      addToast(`Error al guardar usuario: ${error.message}`, "error");
    }
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const filteredProfiles = profiles.filter(
    (profile) =>
      profile.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono text-text-primary">Usuarios</h1>
        <p className="text-text-secondary text-sm">Gestiona los roles y perfiles de los usuarios de la plataforma.</p>
      </div>

      {/* Barra de búsqueda */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
          <Search size={18} />
        </span>
        <input
          type="text"
          placeholder="Buscar usuario por nombre o ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all placeholder:text-text-secondary/50"
        />
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-4">Usuario</th>
                <th className="text-left p-4">ID de Supabase</th>
                <th className="text-left p-4">Rol</th>
                <th className="text-left p-4">Fecha de registro</th>
                <th className="text-left p-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-text-secondary">
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((profile) => (
                  <tr key={profile.id} className="border-b border-border-subtle hover:bg-bg-elevated/40 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className={`p-2.5 rounded-full ${profile.role === "admin" ? "bg-accent-mint/10 text-accent-mint" : "bg-text-secondary/10 text-text-secondary"}`}>
                        {profile.role === "admin" ? <Shield size={18} /> : <User size={18} />}
                      </div>
                      <div>
                        <div className="font-semibold text-text-primary">
                          {profile.full_name ?? "Sin nombre de perfil"}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-text-secondary">
                      {profile.id}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        profile.role === "admin"
                          ? "bg-accent-mint/10 text-accent-mint border border-accent-mint/20 shadow-sm"
                          : "bg-text-secondary/10 text-text-secondary border border-border-subtle"
                      }`}>
                        {profile.role === "admin" ? "Administrador" : "Cliente"}
                      </span>
                    </td>
                    <td className="p-4 text-text-secondary">
                      {formatDate(profile.created_at)}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleOpenEdit(profile)}
                        className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                        title="Editar rol"
                      >
                        <Edit size={16} className="text-accent-cyan" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal formulario de edición */}
      <Modal isOpen={showEditForm} onClose={handleCloseEdit} title="Editar Usuario" size="sm">
        <div className="space-y-4">
          <FormField
            label="Nombre Completo"
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Ej: Juan Pérez"
          />
          <FormField
            label="Rol de Usuario"
            name="role"
            type="select"
            value={form.role}
            onChange={handleChange}
            options={[
              { value: "customer", label: "Cliente (Customer)" },
              { value: "admin", label: "Administrador (Admin)" },
            ]}
          />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button
              onClick={handleCloseEdit}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer"
            >
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}