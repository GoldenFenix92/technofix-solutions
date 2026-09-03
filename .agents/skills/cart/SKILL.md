---
name: cart
description: Gestión del carrito de compras para TechnoFix Solutions. Zustand store, persistencia en localStorage, claves compuestas (product_id, isBundle, variation_id), drawers y checkout.
---

# Cart Skill for TechnoFix Solutions

## Overview
The cart is managed by Zustand store (`src/store/cartStore.ts`) and persists to localStorage.
Items are keyed by a tuple: `(product_id, isBundle, selectedVariation?.id)`.

## Key Files
- `src/store/cartStore.ts` – Zustand store defining cart state and actions.
- `src/components/CartOffcanvas.tsx` – UI for displaying the cart (offcanvas drawer).
- `src/components/AddToCartSection.tsx` – Section on product/bundle/service detail pages for adding to cart.
- `src/components/AddBundleToCartButton.tsx` – Special button for adding bundles (handles variation selection).
- `src/lib/order-items.ts` – Utilities for converting cart items to order items (used in checkout).
- `src/app/api/create-checkout-session/route.ts` – Uses cart data to create Stripe checkout session.

## Cart State Structure
```ts
interface CartItem {
  id: string; // product_id or bundle_id
  isBundle: boolean;
  selectedVariation?: {
    id: string;
    name: string;
    price_modifier: number; // absolute price, not add-on
  };
  quantity: number;
}
```
- The store holds an array of `CartItem`.
- Each item is uniquely identified by `(id, isBundle, selectedVariation?.id)`.
- `price_modifier` is the total price for that variation (not a delta).

## Cart Actions
- `addItem(item: Omit<CartItem, 'quantity'>, quantity?: number)`: Adds item to cart, merging if same key.
- `removeItem(id: string, isBundle: boolean, selectedVariationId?: string)`: Removes one unit or deletes if quantity becomes 0.
- `clear()`: Empties the cart.
- `setQuantity(id: string, isBundle: boolean, selectedVariationId?: string, quantity: number)`: Sets quantity (0 to remove).
- `getItems()`: Returns array of cart items.
- `getTotalPrice()`: Returns sum of `(item.quantity * (item.selectedVariation?.price_modifier || basePrice))`.

## Persistence
- The store subscribes to its own changes and saves the cart array to `localStorage` under key `technofix-cart`.
- On initialization, the store reads from `localStorage` (if exists) and hydrates the state.

## Adding Items
- **Products**: 
  - If product has variations, user must select one before adding.
  - If no variations, `selectedVariation` is undefined.
- **Bundles**: 
  - Bundles have variations (e.g., different service tiers within the bundle).
  - When adding a bundle, the user selects a variation for the bundle as a whole.
  - The bundle's variation price modifier overrides the sum of its items? (No: the bundle's price is set by the variation; the items inside are at their base price but the bundle variation sets a fixed price for the entire bundle.)
  - Actually: the bundle's variation `price_modifier` is the total price for the bundle. The items inside are not priced individually in the cart; the bundle is treated as a single line item with that price.
  - However, for display in the ticket, we need to know which items are in the bundle and show them under a bundle header.
  - Therefore, when adding a bundle to cart, we store:
    - `id`: bundle_id
    - `isBundle`: true
    - `selectedVariation`: the chosen bundle variation (with its price_modifier)
    - Additionally, we store the bundle's items (from the bundle definition) in the cart item? Not in the current design.
  - Looking at the code: in `src/lib/order-items.ts`, there is a function `getCartItemDetails` that fetches the product/bundle data from Supabase to enrich the cart item.
  - And in `renderBundleItems` (used in ticket generation), it expands the bundle to show its components.
  - So the cart only stores the bundle reference, and the expansion happens at order/ticket time.

## Checkout Process
1. User views cart in offcanvas.
2. Clicks "Proceed to Checkout".
3. On `/checkout` page, the cart items are validated (stock, etc.).
4. When submitting checkout:
   - The cart is mapped to an array of items for the Stripe session:
     - For each cart item:
       - If it's a product: 
         - `price_data.unit_amount` = variation price (or base price) in cents.
         - `quantity` = cart item quantity.
         - `description` = product name + variation name (if any).
       - If it's a bundle:
         - Treat as a single line item with:
           - `price_data.unit_amount` = bundle variation price in cents.
           - `quantity` = cart item quantity.
           - `description` = bundle name.
         - Additionally, pass metadata to later expand the bundle in the order:
           - `metadata[_bundle_id]` = bundle_id
           - `metadata[_bundle_name]` = bundle name
           - `metadata[_bundle_variation_id]` = selectedVariation?.id
           - `metadata[_bundle_variation_name]` = selectedVariation?.name
   - The Stripe session is created with these line items.
   - After Stripe redirect, the webhook (`stripe-session-completed`) creates the order via the `create_order` RPC.
   - The `create_order` RPC expects:
     - Items array where each item has:
       - `product_id` or `bundle_id`
       - `isBundle`
       - `quantity`
       - `selectedVariationId` (if applicable)
       - For bundles, it also expects the bundle's items to be expanded? Actually, the `create_order` RPC handles bundle expansion internally (see the RPC definition).

## Important Notes
- **Variation Price**: The `price_modifier` in variations is the absolute price for that variation, not an add-on to a base price. This simplifies pricing.
- **Cart vs Order**: The cart is a temporary state; the order is the persistent record. The cart is cleared after successful checkout.
- **Stock Checking**: Not currently implemented in the cart; stock is checked during checkout (when creating the Stripe session or when confirming the order).
- **Anonymous Users**: The cart works for anonymous users (via localStorage). On sign-in, there is no cart merging (cart remains localStorage-based). If you want to merge carts on login, that would be a feature to add.
- **Performance**: The cart store is lightweight; all operations are synchronous except the initial load from localStorage.

## Common Tasks
- **Adding a new product type**: 
  - Ensure the product has a `price` field (or variations with `price_modifier`).
  - Add the product to the Supabase `products` table.
  - The cart will work as long as the item structure matches.
- **Changing how bundles are displayed in cart**: 
  - Modify `CartOffcanvas.tsx` to show bundle items (currently it just shows the bundle name and variation).
  - You would need to fetch the bundle items from Supabase (or pass them in the cart item, which would require changing the cart structure).
- **Adding discounts to cart**: 
  - Not currently supported. Would require adding a coupon field to the cart store and adjusting the total price calculation.
  - The project applies coupons at the Stripe session level, not in the cart.
- **Persisting cart across devices**: 
  - Currently only localStorage. To persist across devices, you would need to save the cart to the user's profile in Supabase and sync on login.

## Security Considerations
- The cart data is stored in localStorage, which is accessible to JavaScript. Avoid storing sensitive information (though the cart only contains IDs and quantities).
- When converting cart to order items, always validate against the database (e.g., check that the product/bundle exists, is active, and the variation is valid).

## Testing
- Unit tests for the cart store would involve:
  - Testing add/remove/update quantities.
  - Testing merging of same items.
  - Testing persistence (mock localStorage).
- Integration tests would involve:
  - Adding items via UI, checking offcanvas displays correctly.
  - Proceeding to checkout and verifying the Stripe session line items are correct.

## Example Usage
```tsx
// In a product detail component
import { useCartStore } from '@/store/cartStore';

function AddToCartButton({ product }) {
  const { addItem, getItems } = useCartStore();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      isBundle: false,
      selectedVariation: selectedVariation, // if product has variations
    }, quantity);
  };

  return (
    <div>
      <input 
        type="number" 
        value={quantity} 
        onChange={(e) => setQuantity(Number(e.target.value))} 
        min={1} 
      />
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}
```

## References
- Zustand docs: https://zustand-demo.pmnd.rs/
- Cart store implementation: `src/store/cartStore.ts`
- Checkout flow: `src/app/api/create-checkout-session/route.ts`
- Ticket rendering (bundle expansion): `src/components/TicketPDF.tsx` (look for `renderBundleItems`)