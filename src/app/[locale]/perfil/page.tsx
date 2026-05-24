"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import { User, Mail, Phone, Lock, Camera, Edit3, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

interface Profile {
  full_name: string;
  phone: string;
  avatar_url: string;
}

export default function PerfilPage() {
  const t = useTranslations("profile");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const { addToast } = useToast();

  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
    avatar_url: "",
  });
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [form, setForm] = useState(profile);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("full_name, phone, avatar_url")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data);
        setForm(data);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user, authLoading, supabase, router]);

  const handleUpdateProfile = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name,
        phone: form.phone,
      })
      .eq("id", user!.id);

    if (!error) {
      setProfile(form);
      addToast(t("profileUpdated"), "success");
      setShowEditModal(false);
    } else {
      addToast(t("updateError") + ": " + error.message, "error");
    }
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addToast(t("passwordMismatch"), "warning");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      addToast(t("passwordTooShort"), "warning");
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      password: passwordForm.newPassword,
    });

    if (!error) {
      addToast(t("passwordUpdated"), "success");
      setShowPasswordModal(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } else {
      addToast(error.message, "error");
    }
    setSaving(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/admin/upload-image", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      await supabase
        .from("profiles")
        .update({ avatar_url: data.url })
        .eq("id", user!.id);

      setProfile((prev) => ({ ...prev, avatar_url: data.url }));
      setForm((prev) => ({ ...prev, avatar_url: data.url }));
      addToast(t("avatarUpdated"), "success");
    } else {
      addToast(t("avatarError"), "error");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-text-secondary">{t("loading")}</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/"
          className="p-2 rounded-full hover:bg-bg-secondary text-text-secondary hover:text-accent-mint transition-colors"
          title="Volver a la tienda"
        >
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-2xl font-bold font-mono text-text-primary glow-text-mint">
          {t("title")}
        </h1>
      </div>

      <div className="bg-bg-secondary rounded-2xl border border-border-subtle p-8">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative group">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-accent-mint shadow-[0_0_15px_var(--accent-mint-glow)]"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-bg-elevated border-4 border-border-subtle flex items-center justify-center">
                <User size={40} className="text-text-secondary" />
              </div>
            )}
            <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <Camera size={24} className="text-white" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </label>
          </div>
        </div>

        {/* Datos */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-bg-primary rounded-xl">
            <User size={20} className="text-accent-mint" />
            <div>
              <p className="text-xs text-text-secondary">{t("name")}</p>
              <p className="text-text-primary font-semibold">
                {profile.full_name || t("notConfigured")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-bg-primary rounded-xl">
            <Mail size={20} className="text-accent-mint" />
            <div>
              <p className="text-xs text-text-secondary">{t("email")}</p>
              <p className="text-text-primary font-semibold">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-bg-primary rounded-xl">
            <Phone size={20} className="text-accent-mint" />
            <div>
              <p className="text-xs text-text-secondary">{t("phone")}</p>
              <p className="text-text-primary font-semibold">
                {profile.phone || t("notConfigured")}
              </p>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-3 mt-8">
          <button
            onClick={() => setShowEditModal(true)}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-accent-mint text-bg-primary font-bold uppercase tracking-wider text-xs rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            <Edit3 size={16} />
            {t("editProfile")}
          </button>
          <button
            onClick={() => setShowPasswordModal(true)}
            className="flex-1 flex items-center justify-center gap-2 py-3 border border-accent-mint text-accent-mint font-bold uppercase tracking-wider text-xs rounded-xl hover:bg-accent-mint/10 transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            <Lock size={16} />
            {t("changePassword")}
          </button>
        </div>
      </div>

      {/* Modal editar perfil */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title={t("editTitle")}
        size="sm"
      >
        <div className="space-y-4">
          <FormField
            label={t("fullName")}
            name="full_name"
            value={form.full_name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, full_name: e.target.value }))
            }
          />
          <FormField
            label={t("phoneLabel")}
            name="phone"
            value={form.phone}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, phone: e.target.value }))
            }
          />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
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
      </Modal>

      {/* Modal cambiar contraseña */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title={t("changePassword")}
        size="sm"
      >
        <div className="space-y-4">
          <FormField
            label={t("currentPassword")}
            name="currentPassword"
            type="password"
            value={passwordForm.currentPassword}
            onChange={(e) =>
              setPasswordForm((prev) => ({
                ...prev,
                currentPassword: e.target.value,
              }))
            }
          />
          <FormField
            label={t("newPassword")}
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={(e) =>
              setPasswordForm((prev) => ({
                ...prev,
                newPassword: e.target.value,
              }))
            }
          />
          <FormField
            label={t("confirmPassword")}
            name="confirmPassword"
            type="password"
            value={passwordForm.confirmPassword}
            onChange={(e) =>
              setPasswordForm((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
              }))
            }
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
      </Modal>
    </div>
  );
}