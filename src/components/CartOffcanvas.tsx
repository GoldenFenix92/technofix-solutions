"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

interface CartOffcanvasProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartOffcanvas({ isOpen, onClose }: CartOffcanvasProps) {
  const {
    items,
    removeItem,
    updateQuantity,
    applyCoupon,
    removeCoupon,
    clearCart,
    couponCode,
    discount,
    getTotal,
  } = useCartStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();
  const { theme } = useTheme();

  const total = getTotal();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // Close offcanvas on escape key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden"; // Prevent background scrolling
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleApplyCoupon = async () => {
    setCouponError("");
    setCouponSuccess("");
    if (!couponInput.trim()) return;

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), cartTotal: subtotal }),
      });
      const data = await res.json();
      if (!data.valid) {
        const errorMsg = data.error || "Cupón no válido";
        setCouponError(errorMsg);
        addToast(errorMsg, "error");
      } else {
        applyCoupon(
          couponInput.trim().toUpperCase(),
          data.discount,
          data.discountType,
          data.couponId
        );
        const successMsg = `Cupón aplicado: -$${data.discount.toFixed(2)}`;
        setCouponSuccess(successMsg);
        setCouponInput("");
        addToast(`Cupón "${couponInput.trim().toUpperCase()}" aplicado correctamente!`, "success");
      }
    } catch {
      setCouponError("Error al validar el cupón");
      addToast("Error de conexión al validar el cupón", "error");
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponSuccess("");
    setCouponError("");
    addToast("Cupón eliminado del carrito", "info");
  };

  const handleRemoveItem = (productId: number, productName: string, isBundle?: boolean) => {
    removeItem(productId, isBundle);
    addToast(`"${productName}" eliminado del carrito`, "info");
  };

  const handleClearCart = () => {
    clearCart();
    setCouponSuccess("");
    setCouponError("");
    addToast("Carrito vaciado correctamente", "info");
  };

  const handleCheckout = () => {
    onClose();
    if (!user) {
      router.push("/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex">
      {/* Backdrop with fade-in animation */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Panel with slide-in animation */}
      <div className="relative ml-auto w-full max-w-md bg-bg-elevated/95 backdrop-blur-lg border-l border-border-neon/30 shadow-neon-mint h-full overflow-y-auto p-6 flex flex-col transition-transform duration-300 animate-slide-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-bg-secondary text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold font-mono text-accent-mint flex items-center gap-2">
            <ShoppingBag size={22} />
            <span>Tu Carrito</span>
          </h2>
          {items.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-xs text-text-secondary hover:text-error transition-colors flex items-center gap-1 font-semibold uppercase tracking-wider cursor-pointer"
              title="Vaciar carrito"
            >
              <Trash2 size={14} />
              Vaciar
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <ShoppingBag size={48} className="text-text-secondary/35 stroke-[1.5]" />
            <p className="text-text-secondary">Tu carrito está vacío.</p>
            <Link
              href="/productos"
              onClick={onClose}
              className="px-4 py-2 border border-accent-mint/35 text-accent-mint rounded-xl text-xs uppercase tracking-wider font-bold hover:bg-accent-mint hover:text-bg-primary transition-all duration-300"
            >
              Ver Catálogo
            </Link>
          </div>
        ) : (
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={`${item.product_id}-${item.isBundle ? "bundle" : "product"}`}
                className="flex gap-3 bg-bg-secondary/40 backdrop-blur-md p-3 rounded-xl border border-border-subtle hover:border-border-neon/20 transition-all duration-300"
              >
                <div className="relative w-16 h-16 shrink-0 bg-bg-primary rounded-lg overflow-hidden border border-border-subtle">
                  <img
                    src={
                      !item.image_url ||
                      item.image_url === "/images/placeholder-product.png" ||
                      item.image_url === "/images/placeholder-product.svg"
                        ? theme === "dark"
                          ? "/images/placeholder-product-dark.jpg"
                          : "/images/placeholder-product-light.png"
                        : item.image_url
                    }
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={item.isBundle ? "/paquetes" : `/productos/${item.slug}`}
                    onClick={onClose}
                    className="font-semibold text-text-primary hover:text-accent-mint text-sm line-clamp-1 transition-colors"
                  >
                    {item.name}
                  </Link>
                  <p className="text-accent-mint font-semibold font-mono text-xs mt-0.5">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center border border-border-subtle rounded bg-bg-primary/50">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.isBundle)}
                        className="p-1 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-l transition-colors cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-mono w-6 text-center text-text-primary select-none">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.isBundle)}
                        className="p-1 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-r transition-colors cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.product_id, item.name, item.isBundle)}
                      className="ml-auto p-1.5 text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer"
                      title="Eliminar producto"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-6 border-t border-border-subtle/50 pt-4 space-y-4">
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {couponCode && (
                <div className="flex justify-between text-accent-cyan items-center">
                  <div className="flex items-center gap-1.5">
                    <span>Cupón:</span>
                    <span className="bg-accent-cyan/10 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">
                      {couponCode}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>-${discount.toFixed(2)}</span>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-error hover:underline text-[10px] uppercase font-bold tracking-wider cursor-pointer"
                    >
                      [Quitar]
                    </button>
                  </div>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-text-primary border-t border-border-subtle/30 pt-2 mt-2">
                <span>Total</span>
                <span className="text-accent-mint">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupon Application Box */}
            <div className="pt-2">
              {!couponCode ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Código de cupón"
                    className="flex-1 bg-bg-secondary/60 border border-border-subtle rounded-lg px-3 py-2 text-xs uppercase focus:outline-none focus:border-accent-mint/50 focus:bg-bg-secondary transition-all"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="bg-accent-cyan text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:shadow-neon-cyan hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
              ) : null}
              {couponError && <p className="text-error text-[10px] mt-1 font-semibold">{couponError}</p>}
              {couponSuccess && <p className="text-accent-mint text-[10px] mt-1 font-semibold">{couponSuccess}</p>}
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-accent-mint text-bg-primary font-bold py-3.5 rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 text-sm uppercase tracking-wider cursor-pointer mt-2"
            >
              Ir al checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
