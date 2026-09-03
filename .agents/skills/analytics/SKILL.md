---
name: analytics
description: Arquitectura de analíticas web para TechnoFix Solutions. Tracking de navegación con AnalyticsInitializer, API pública /api/analytics/track, tabla analytics_events en Supabase y panel /admin/analiticas.
---

# Analytics Skill for TechnoFix Solutions

## Overview
Web analytics is crucial for understanding user behavior, optimizing conversion funnels, and making data-driven decisions. This skill outlines approaches to implement and manage analytics for the TechnoFix Solutions e-commerce platform, considering privacy regulations (especially relevant for Mexican users) and business needs.

## Key Metrics to Track
### Acquisition
- Traffic sources (organic, direct, referral, social, paid)
- Geographic distribution (important for MXN pricing)
- Device breakdown (mobile vs desktop)

### Engagement
- Page views and unique visitors
- Average session duration
- Bounce rate
- Pages per session
- Scroll depth (especially on product/collection pages)

### Conversion Funnel
- Product views
- Add to cart events
- Cart initiation rate
- Checkout initiation
- Purchase completion
- Average order value (AOV)
- Conversion rate by traffic source
- Coupon usage rate

### Retention
- Returning visitor rate
- Purchase frequency
- Customer lifetime value (CLV)
- Newsletter signups

### Specific to TechnoFix Solutions
- Service vs bundle vs product conversion rates
- WhatsApp sharing rate (from ticket)
- Error report submission rate
- Admin panel usage metrics (for internal tooling)
- External product click-through rates (for Mercado Libre affiliate links)

## Implementation Approaches

### Option 1: Third-Party Analytics (Recommended for Simplicity)
#### Google Analytics 4 (GA4)
- **Pros**: Industry standard, robust features, free tier, good integration with Google Ads
- **Cons**: Privacy concerns, requires cookie consent, data leaves your control
- **Implementation**:
  1. Create GA4 property
  2. Add measurement ID to environment variables
  3. Use `nextjs-google-analytics` or manual implementation via `next/script`
  4. Track key events with `gtag('event', ...)`

#### Plausible or Fathom (Privacy-Focused)
- **Pros**: Lightweight, privacy-first, no cookies needed, GDPR/CCPA compliant by default
- **Cons**: Fewer advanced features than GA4
- **Implementation**:
  1. Sign up for service
  2. Add script via `next/script` with `strategy="lazyAfterInteractive"`
  3. Track custom events via their API

### Option 2: Self-Hosted Analytics (Maximum Control)
#### Using Supabase + Custom Events
- **Pros**: Full data ownership, no third-party sharing, integrates with existing Supabase setup
- **Cons**: Requires building and maintaining dashboards, more development effort
- **Implementation**:
  1. Create `analytics_events` table in Supabase:
     ```sql
     CREATE TABLE analytics_events (
       id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
       user_id UUID REFERENCES auth.users,
       session_id TEXT,
       event_type TEXT NOT NULL,
       event_properties JSONB,
       page_url TEXT,
       referrer TEXT,
       user_agent TEXT,
       ip_address INET,
       created_at TIMESTAMPTZ DEFAULT NOW()
     );
     
     CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
     CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
     CREATE INDEX idx_analytics_events_event_type ON analytics_events(event_type);
     ```
  2. Create edge function or API route to accept events:
     - `/api/analytics` (POST)
     - Validate and store events
     - Implement rate limiting to prevent abuse
  3. Track events from client and server:
     - Client: Send via `fetch('/api/analytics', {method: 'POST', body: JSON.stringify(eventData)})`
     - Server: Direct Supabase insert (using service role for backend events)

#### Open Source Alternatives
- **Matomo**: Self-hosted, GA-feature-rich, requires server
- **Umami**: Simple, lightweight, easy to deploy on Vercel/Serverless

## Next.js Implementation Considerations

### App Router Compatibility
- Use `next/script` for third-party scripts:
  ```tsx
  // In layout.tsx or specific pages
  <Script 
    src="https://plausible.io/js/plausible.js" 
    data-domain="technofix-solutions.vercel.app"
    strategy="afterInteractive"
  />
  ```
### App Router Tracking Implementation
- Centralized tracking client:
  ```tsx
  // src/lib/useAnalytics.ts
  import { initAnalytics, trackEvent } from '@/lib/useAnalytics';

  // Track key actions (e.g. cart, checkout, view)
  trackEvent({
    event_type: 'add_to_cart',
    event_properties: { product_id: id, price: 1200 },
  });
  ```

### Event Tracking Strategy
#### Automatic Page Views (App Router)
- Handled by `src/components/AnalyticsInitializer.tsx` in `src/app/[locale]/layout.tsx`:
  ```tsx
  'use client';
  import { useEffect } from 'react';
  import { initAnalytics, trackEvent } from '@/lib/useAnalytics';
  import { usePathname } from '@/i18n/routing';

  export default function AnalyticsInitializer() {
    const pathname = usePathname();

    useEffect(() => {
      initAnalytics();
      trackEvent({
        event_type: 'page_view',
        page_url: typeof window !== 'undefined' ? window.location.href : undefined,
      });
    }, [pathname]);

    return null;
  }
  ```
- Events are sent to `POST /api/analytics/track` with `keepalive: true`.
- Stored in `public.analytics_events` and visualized in `/admin/analiticas`.

#### Key User Interaction Events
1. **Product/Bundle/Service Views**:
   - Track on detail pages when content loads
   - Include: item ID, name, category, price, isBundle flag

2. **Add to Cart**:
   - Track from `AddToCartSection` or `AddBundleToCartButton`
   - Include: item ID, quantity, variation selected, cart total before/after

3. **Cart Actions**:
   - Remove item, quantity change, view cart
   - Track cart value and item count

4. **Checkout Initiation**:
   - Track when user clicks "Proceed to Checkout" from cart
   - Include: cart value, item count, applied coupon

5. **Purchase Completion**:
   - Track from Stripe webhook (`checkout.session.completed`) AND success page
   - Include: order ID, total, payment method, items purchased, coupon used

6. **Coupon Usage**:
   - Track when coupon is applied and when it's rejected (invalid/expired)

7. **WhastApp Sharing**:
   - Track from ticket generation/sharing button
   - Include: order ID, ticket type (PDF/WhatsApp)

8. **Error Reports**:
   - Track when user submits error from footer
   - Include: error category, page where error occurred

9. **Admin Actions**:
   - Track key admin actions for internal tooling improvement
   - Include: action type, resource ID, user ID

## Privacy & Compliance Considerations
### For Mexican Users (LFPDPPP)
- **Consent**: Implement cookie consent banner for non-essential analytics
- **Data Minimization**: Only collect necessary data
- **Anonymization**: Consider anonymizing IP addresses after short period
- **Retention Policy**: Define and implement data retention limits
- **Access Rights**: Provide way for users to request data deletion/access
- **Transparency**: Update privacy policy to explain analytics usage

### Technical Implementation
- **Cookie Consent**: 
  - Use a solution like `react-cookie-consent` or custom implementation
  - Only load analytics scripts after consent given
  - Store consent preference in localStorage or cookie
- **IP Anonymization**:
  - For self-hosted: truncate IP before storing (e.g., remove last octet)
  - For third-party: check if service offers IP anonymization
- **Do Not Track**: Respect `DNT` browser setting
- **Data Export/Deletion**: 
  - For self-hosted: implement API endpoints for GDPR requests
  - For third-party: use their provided tools

## Performance Impact
- **Script Loading**: 
  - Load analytics scripts after interactive (`strategy="lazyAfterInteractive"`)
  - Consider lazy-loading until user interacts with page
- **Event Batching**: 
  - Batch multiple events before sending to reduce network calls
  - Implement queue with flush on visibilitychange or beforeunload
- **Error Handling**: 
  - Never let analytics failures break the site
  - Use try/catch around all tracking calls
- **Size Budget**: 
  - Keep analytics-related JS under 5KB gzipped if possible

## Dashboard & Reporting
### For Third-Party Tools
- Use built-in dashboards
- Create custom reports for e-commerce metrics
- Set up automated email reports (daily/weekly)

### For Self-Hosted Supabase Solution
- Create admin dashboard under `/admin/analiticas`:
  - Overview: visitors, conversions, revenue
  - Funnel visualization: product view → add to cart → checkout → purchase
  - Top pages/products
  - Traffic sources
  - Geographic distribution
  - Real-time activity (limited)
- Use libraries like:
  - Recharts or Chart.js for visualizations
  - TanStack Table for data grids
  - Consider scheduling materialized views for complex queries

## Common Tasks
### Setting Up GA4
1. Create Google Analytics 4 property
2. Get Measurement ID (G-XXXXXXXXXX)
3. Add to `.env.local`: `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX`
4. Create `src/lib/ga.ts`:
   ```ts
   export const initGA = () => {
     if (typeof window !== 'undefined' && window.gtag) {
       window.gtag('js', new Date());
       window.gtag('config', process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
     }
   };

   export const trackEvent = ({ action, category, label, value }) => {
     if (typeof window !== 'undefined' && window.gtag) {
       window.gtag('event', action, {
         event_category: category,
         event_label: label,
         value: value
       });
     }
   };
   ```
5. Call `initGA()` in `layout.tsx` useEffect
6. Use `trackEvent()` for custom events

### Setting Up Self-Hosted Supabase Analytics
1. Run migration to create `analytics_events` table
2. Create API route: `src/app/api/analytics/route.ts`
   ```ts
   import { NextRequest, NextResponse } from 'next/server';
   import { createServiceClient } from '@/lib/supabase/service';

   export async function POST(request: NextRequest) {
     try {
       const eventData = await request.json();
       // Validate required fields
       const { error } = await createServiceClient()
         .from('analytics_events')
         .insert([{
           user_id: eventData.user_id || null,
           session_id: eventData.session_id,
           event_type: eventData.event_type,
           event_properties: eventData.event_properties,
           page_url: eventData.page_url,
           referrer: eventData.referrer,
           user_agent: eventData.user_agent,
           ip_address: request.ip ?? null
         }]);

       if (error) throw error;

       return NextResponse.json({ success: true });
     } catch (error) {
       console.error('Analytics error:', error);
       // Never fail the request due to analytics
       return NextResponse.json({ success: true }); // Always 2xx to prevent retries
     }
   }
   ```
3. Create hook: `src/lib/useAnalytics.ts` as described earlier
4. Implement tracking in key locations
5. Build admin dashboard to visualize data

### Adding Custom Event Tracking
1. Identify the user action to track
2. Determine what properties are relevant
3. Add tracking call at the appropriate point in the code
4. Test in development (console.log or Supabase dashboard)
5. Verify in production analytics

## Maintenance & Best Practices
- **Regular Audits**: Quarterly review of what's being tracked and why
- **Data Quality**: Monitor for missing or malformed events
- **Privacy Compliance**: 
  - Update privacy policy when adding new tracking
  - Conduct DPIA for new tracking features
  - Honor opt-out requests promptly
- **Performance Monitoring**: 
  - Check impact on LCP and FID
  - Ensure analytics don't block rendering
- **Testing**: 
  - Test event tracking in staging before production
  - Use real-time views (GA) or immediate Supabase queries to verify
- **Documentation**: 
  - Keep `docs/ANALYTICS.md` updated with tracking plan
  - Document all events and their properties
  - Note any known limitations or gaps

## References
- GA4 for Next.js: https://developers.google.com/analytics/devguides/collection/ga4
- Plausible Docs: https://plausible.io/docs
- Supabase Row Level Security: https://supabase.com/docs/guides/auth/row-level-security
- Web Vitals: https://web.dev/vitals/
- LFPDPPP (Mexico Privacy Law): https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf