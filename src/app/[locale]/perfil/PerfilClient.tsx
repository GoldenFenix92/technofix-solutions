"use client";

import { useState, useRef, useEffect } from "react";
import { useToast } from "@/context/ToastContext";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import { User as UserIcon, Mail, Phone, Lock, Camera, Edit3, ArrowLeft, ZoomIn, Check, X } from "lucide-react";
import Link from "next/link";

interface Profile {
  full_name: string;
  phone: string;
  avatar_url: string;
}

interface PerfilClientProps {
  initialProfile: Profile;
  user: any;
}

export default function PerfilClient({ initialProfile, user }: PerfilClientProps) {
  const t = useTranslations("profile");
  const supabase = createClient();
  const { addToast } = useToast();

  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [form, setForm] = useState(profile);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);

  // Estados del recortador
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      if (form.phone && form.phone.trim() !== "") {
        const { data: existingPhone, error: checkError } = await supabase
          .from("profiles")
          .select("id")
          .eq("phone", form.phone.trim())
          .neq("id", user!.id)
          .maybeSingle();

        if (checkError) {
          console.error("Error al validar teléfono duplicado:", checkError);
        }

        if (existingPhone) {
          addToast("Este número de teléfono ya está registrado en otra cuenta.", "error");
          setSaving(false);
          return;
        }
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name,
          phone: form.phone ? form.phone.trim() : "",
        })
        .eq("id", user!.id);

      if (!error) {
        setProfile(form);
        addToast(t("profileUpdated"), "success");
        setShowEditModal(false);
      } else {
        addToast(t("updateError") + ": " + error.message, "error");
      }
    } catch (err) {
      console.error("Error al guardar perfil:", err);
      addToast(t("updateError") || "Error al actualizar", "error");
    } finally {
      setSaving(false);
    }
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

  // Manejo de archivo seleccionado
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
    // Limpiar input
    e.target.value = "";
  };

  // Eventos de arrastre para el cropper
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Soporte táctil
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.touches[0].clientX - offset.x, y: e.touches[0].clientY - offset.y };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    setOffset({
      x: e.touches[0].clientX - dragStart.current.x,
      y: e.touches[0].clientY - dragStart.current.y,
    });
  };

  // Confirmar recorte y procesar a WebP
  const handleCropSave = async () => {
    if (!imageSrc || !imageRef.current) return;
    setSaving(true);

    try {
      const canvas = document.createElement("canvas");
      // Resolucion óptima para avatar: 256x256
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        // Limpiar canvas
        ctx.clearRect(0, 0, 256, 256);

        const img = imageRef.current;
        const containerSize = 280; // tamaño del contenedor visual de recorte
        
        // Obtener tamaño natural de la imagen
        const naturalWidth = img.naturalWidth;
        const naturalHeight = img.naturalHeight;

        // Calcular aspect ratio
        const imgRatio = naturalWidth / naturalHeight;

        let renderWidth = containerSize;
        let renderHeight = containerSize;

        if (imgRatio > 1) {
          renderHeight = containerSize;
          renderWidth = containerSize * imgRatio;
        } else {
          renderWidth = containerSize;
          renderHeight = containerSize / imgRatio;
        }

        // Aplicar zoom y offset
        const scaleX = renderWidth * zoom;
        const scaleY = renderHeight * zoom;

        // Calcular la posición central del recorte con base en el offset del contenedor visual
        // El centro del contenedor está en (containerSize/2, containerSize/2)
        const dx = (256 - 256 * zoom) / 2 + (offset.x * 256) / containerSize;
        const dy = (256 - 256 * zoom) / 2 + (offset.y * 256) / containerSize;

        // Ajuste fino para dibujar la imagen escalada y posicionada en el canvas de 256x256
        // Centrar imagen base primero
        const startX = (256 - (renderWidth * 256) / containerSize) / 2 + (offset.x * 256) / containerSize;
        const startY = (256 - (renderHeight * 256) / containerSize) / 2 + (offset.y * 256) / containerSize;

        ctx.drawImage(
          img,
          startX - (renderWidth * (zoom - 1) * 256) / (containerSize * 2),
          startY - (renderHeight * (zoom - 1) * 256) / (containerSize * 2),
          (renderWidth * zoom * 256) / containerSize,
          (renderHeight * zoom * 256) / containerSize
        );

        // Convertir a blob de WebP
        canvas.toBlob(async (blob) => {
          if (!blob) {
            addToast(t("avatarError"), "error");
            setSaving(false);
            return;
          }

          const formData = new FormData();
          formData.append("file", blob, "avatar.webp");

          const res = await fetch("/api/profile/upload-avatar", {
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
            setShowCropModal(false);
          } else {
            addToast(t("avatarError"), "error");
          }
          setSaving(false);
        }, "image/webp", 0.85); // 0.85 calidad de compresión WebP
      }
    } catch (err) {
      console.error(err);
      addToast(t("avatarError"), "error");
      setSaving(false);
    }
  };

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
                <UserIcon size={40} className="text-text-secondary" />
              </div>
            )}
            <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <Camera size={24} className="text-white" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Datos */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-bg-primary rounded-xl">
            <UserIcon size={20} className="text-accent-mint" />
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
            onClick={() => {
              setForm(profile);
              setShowEditModal(true);
            }}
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

      {/* Modal de recorte de imagen */}
      <Modal
        isOpen={showCropModal}
        onClose={() => setShowCropModal(false)}
        title="Ajustar Imagen de Perfil"
        size="sm"
      >
        <div className="flex flex-col items-center gap-6 py-2">
          <p className="text-xs text-text-secondary text-center">
            Arrastra para posicionar y usa la barra inferior para ajustar el tamaño.
          </p>

          {/* Contenedor del Visor */}
          <div
            ref={containerRef}
            className="w-[280px] h-[280px] rounded-2xl relative overflow-hidden bg-black/40 border border-border-subtle cursor-move select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleMouseUpOrLeave}
          >
            {imageSrc && (
              <img
                ref={imageRef}
                src={imageSrc}
                alt="Para recortar"
                className="max-w-none absolute origin-center pointer-events-none select-none transition-transform duration-75"
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                  top: "50%",
                  left: "50%",
                  transformOrigin: "center",
                  marginTop: "-140px", // centrado en un contenedor de 280x280
                  marginLeft: "-140px",
                  width: "280px",
                  height: "auto",
                }}
              />
            )}
            
            {/* Máscara de recorte circular */}
            <div className="absolute inset-0 border-30px border-black/60 pointer-events-none flex items-center justify-center">
              <div className="w-[220px] h-[220px] rounded-full border border-accent-mint shadow-[0_0_15px_var(--accent-mint-glow)]" />
            </div>
          </div>

          {/* Control del Zoom Slider */}
          <div className="w-full flex items-center gap-3 px-2">
            <ZoomIn size={16} className="text-text-secondary" />
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="flex-1 accent-accent-mint h-1 bg-bg-secondary rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-accent-mint w-8 text-right">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <div className="flex justify-end gap-3 w-full border-t border-border-subtle pt-4 mt-2">
            <button
              onClick={() => setShowCropModal(false)}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold flex items-center gap-1 cursor-pointer"
            >
              <X size={16} /> Cancelar
            </button>
            <button
              onClick={handleCropSave}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all disabled:opacity-50 text-sm flex items-center gap-1 cursor-pointer"
            >
              <Check size={16} /> {saving ? "Guardando..." : "Guardar WebP"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
