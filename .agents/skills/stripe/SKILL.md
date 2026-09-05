---
name: stripe
description: Guía de integración de Stripe en TechnoFix Solutions. Pagos seguros, cobros precisos (totales no negativos), webhooks y opciones de pago mínimo.
---

# Stripe en TechnoFix Solutions

Esta skill se enfoca en las mejores prácticas y reglas críticas para implementar y mantener la integración con Stripe, evitando errores de cálculo y previniendo cobros negativos o inválidos a clientes.

## 1. Integración Principal

La integración de Stripe se maneja a través de la API `create-checkout-session`. Se deben soportar dos modalidades de pago con tarjeta:
- **Pago completo:** El cliente paga el 100% del total de la orden.
- **Pago mínimo (Anticipo):** El cliente paga un porcentaje (normalmente el 50%) configurado en `paymentSettings.min_percentage`.

## 2. Reglas Críticas de Cálculo (Prevención de Fallos)

Para evitar cobros erróneos (como totales negativos o fallos de cálculo con cupones), SIEMPRE obedece las siguientes reglas:

- **Nunca enviar un total negativo a Stripe:** El total a cobrar (`stripe_amount`) jamás debe ser menor a `0`. Esto rompería la API de Stripe y asustaría al cliente.
- **Calculo de cupones:** El endpoint `/api/coupons/validate` siempre devuelve el valor monetario del descuento (`discount`), no el porcentaje. El store del carrito (`cartStore.ts`) debe usar este valor absoluto para restar del subtotal, utilizando `Math.max(0, subtotal - discount)` para prevenir números negativos.
- **Cobros con descuento del 100%:** Si el total tras el descuento es `$0`, la lógica debe evitar llamar a Stripe Checkout. Se debe procesar la orden como pagada internamente.

## 3. Webhooks

- Para probar webhooks en entorno local: `stripe listen --api-key $(cat .claude/memory/stripe-access-token) --forward-to localhost:3000/api/stripe-webhook`
- Los webhooks son esenciales para marcar las órdenes como pagadas y sincronizar el estado. Siempre valida las firmas de Stripe usando la variable `STRIPE_WEBHOOK_SECRET`.

## 4. Tipos de Moneda y Formato

- **Moneda:** MXN por defecto.
- **Montos en centavos:** Stripe requiere que los montos se envíen en centavos (`amount * 100`). Asegúrate de usar `Math.round(amount * 100)` para evitar problemas de precisión en decimales flotantes al enviar el `unit_amount`.

## 5. Pruebas y Validación

- Antes de realizar cambios que afecten al total del carrito o a la lógica de pago de Stripe, utiliza un cupón del 100% y un cupón de monto fijo mayor al total para asegurar que no se produzcan resultados negativos.
- Asegúrate de que las opciones de pago en `checkout/page.tsx` calculen el porcentaje de anticipo correctamente basándose en el total *ya ajustado por descuentos*.
