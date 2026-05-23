"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import FormField from "@/components/admin/FormField";
import { User, Mail, Phone, Shield, Edit2, Lock, Camera, Loader2, ArrowLeft, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";

// Inicializador del cliente de Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface UserProfile {
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
}

export default function ProfilePage() {
  const t = useTranslations("profile");
  const { user, loading: authLoading, signOut } = useAuth(); // Se cambia 'logout' por 'signOut' que es el tipado correcto de AuthContextValue
  const { addToast } = useToast();
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale || "es"; // Detecta el locale actual de la URL de Next.js

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Cargar perfil desde la tabla custom de Supabase
  useEffect(() => {
    async function fetchProfileData() {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, phone, avatar_url")
          .eq("id", user.id)
          .single();

        if (data) {
          setProfile(data);
          setProfileForm({
            fullName: data.full_name || "",
            phone: data.phone || "",
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingProfile(false);
      }
    }

    if (!authLoading) {
      if (!user) {
        router.push(`/${locale}/login?redirect=/perfil`);
      } else {
        fetchProfileData();
      }
    }
  }, [user, authLoading, router, locale]);

  // Función para cerrar sesión y regresar automáticamente a la página principal
  const handleLogout = async () => {
    try {
      // 1. Cerrar sesión en Supabase
      await signOut();

      // Forzamos la carga completa del sitio en la raíz
      window.location.href = window.location.origin;

      // 3. Opcional: Refrescar la ruta para limpiar estados de caché
      router.refresh();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };
  

  if (authLoading || fetchingProfile || !user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-accent-mint" size={32} />
        <span className="text-xs font-mono uppercase tracking-widest text-text-secondary">
          {t("loading")}
        </span>
      </div>
    );
  }

  const handleUpdateProfile = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profileForm.fullName,
        phone: profileForm.phone,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setSaving(false);
    if (error) {
      addToast(t("updateError"), "error");
    } else {
      addToast(t("profileUpdated"), "success");
      setProfile((prev) => prev ? { ...prev, full_name: profileForm.fullName, phone: profileForm.phone } : null);
      setShowEditModal(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addToast(t("passwordMismatch"), "error");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      addToast(t("passwordTooShort"), "error");
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      password: passwordForm.newPassword
    });
    setSaving(false);

    if (error) {
      addToast(t("passwordError"), "error");
    } else {
      addToast(t("passwordUpdated"), "success");
      setShowPasswordModal(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}-${Math.random()}.${fileExt}`;

    setSaving(true);
    
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      addToast(t("avatarError"), "error");
      setSaving(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', user.id);

    setSaving(false);

    if (updateError) {
      addToast(t("avatarError"), "error");
    } else {
      setProfile((prev) => prev ? { ...prev, avatar_url: publicUrl } : null);
      addToast(t("avatarUpdated"), "success");
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />

        {/* Encabezado con Botón de Regresar a Inicio y Título */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-2 border-b border-border-subtle/50">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/${locale}`)}
              className="p-2 rounded-xl border border-border-subtle bg-bg-secondary/50 text-text-secondary hover:text-accent-mint hover:border-accent-mint/40 transition-all cursor-pointer group"
              title={t("backToHome")}
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <h1 className="text-xl font-bold font-mono text-accent-mint uppercase tracking-wider flex items-center gap-2">
              <Shield size={20} />
              {t("title")}
            </h1>
          </div>

          {/* Botón de cerrar sesión con redirección */}
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-status-error/80 hover:text-status-error border border-status-error/20 hover:border-status-error/50 bg-status-error/5 hover:bg-status-error/10 rounded-xl transition-all cursor-pointer"
          >
            <LogOut size={14} />
            {t("logoutButton")}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
          <div className="relative w-24 h-24 rounded-full border-2 border-border-subtle group overflow-hidden bg-bg-primary shadow-md">
            <img
              src={profile?.avatar_url || "/images/placeholder-avatar.png"}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
            <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] uppercase font-bold tracking-wider cursor-pointer transition-opacity duration-200">
              <Camera size={16} className="mb-1 text-accent-mint" />
              <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
            </label>
          </div>

          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-lg font-bold text-text-primary">{profile?.full_name || user.email?.split("@")[0]}</h2>
            <p className="text-xs text-text-secondary font-mono bg-bg-secondary/40 border border-border-subtle/50 px-2 py-0.5 rounded-md inline-block">
              ID: {user.id.substring(0, 8)}...
            </p>
          </div>

          <div className="sm:ml-auto flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl transition-all cursor-pointer"
            >
              <Edit2 size={12} /> {t("editProfile")}
            </button>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-bg-secondary hover:bg-bg-elevated text-text-primary border border-border-subtle rounded-xl transition-all cursor-pointer"
            >
              <Lock size={12} /> {t("changePassword")}
            </button>
          </div>
        </div>

        {/* Detalles Informativos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-bg-primary/40 border border-border-subtle/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-bg-secondary border border-border-subtle text-text-secondary">
              <User size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{t("name")}</p>
              <p className="text-sm font-semibold text-text-primary mt-0.5">{profile?.full_name || t("notConfigured")}</p>
            </div>
          </div>

          <div className="bg-bg-primary/40 border border-border-subtle/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-bg-secondary border border-border-subtle text-text-secondary">
              <Mail size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{t("email")}</p>
              <p className="text-sm font-semibold font-mono text-text-primary mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="bg-bg-primary/40 border border-border-subtle/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-bg-secondary border border-border-subtle text-text-secondary">
              <Phone size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{t("phone")}</p>
              <p className="text-sm font-semibold font-mono text-text-primary mt-0.5">{profile?.phone || t("notConfigured")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL EDITAR PERFIL */}
      {showEditModal && (
        <div className="fixed inset-0 z-250 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowEditModal(false)} />
          <div className="relative w-full max-w-md bg-bg-elevated border border-border-subtle p-6 rounded-2xl shadow-xl space-y-4 animate-scale-in">
            <h2 className="text-sm font-bold font-mono text-accent-mint uppercase tracking-widest pb-2 border-b border-border-subtle/50">
              {t("editTitle")}
            </h2>
            <FormField
              label={t("fullName")}
              name="fullName"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))}
            />
            
            <div>
              <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1 block">
                {t("phoneLabel")}
              </label>
              <input
                type="text"
                maxLength={10}
                value={profileForm.phone}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value.replace(/\D/g, "") }))}
                className="w-full bg-bg-primary/60 border border-border-subtle rounded-xl px-4 py-2.5 text-sm font-mono text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-accent-mint/50 transition-all"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleUpdateProfile}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all disabled:opacity-50 text-sm cursor-pointer"
              >
                {saving ? t("saving") : t("save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CAMBIAR CLAVE */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-250 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowPasswordModal(false)} />
          <div className="relative w-full max-w-md bg-bg-elevated border border-border-subtle p-6 rounded-2xl shadow-xl space-y-4 animate-scale-in">
            <h2 className="text-sm font-bold font-mono text-accent-mint uppercase tracking-widest pb-2 border-b border-border-subtle/50">
              {t("changePassword")}
            </h2>
            <FormField
              label={t("currentPassword")}
              name="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
            />
            <FormField
              label={t("newPassword")}
              name="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
            />
            <FormField
              label={t("confirmPassword")}
              name="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
            />
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleChangePassword}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all disabled:opacity-50 text-sm cursor-pointer"
              >
                {saving ? t("updating") : t("update")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}