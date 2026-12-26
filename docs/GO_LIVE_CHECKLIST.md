# Go-live checklist

## Business configuration
- [ ] Confirm the operator controls the WhatsApp destination and support contact.
- [ ] Verify outlet ownership, coordinates, hours, and service coverage.
- [ ] Replace sample prices and availability with verified data.
- [ ] Confirm the checkout message contains only the information needed to fulfill an order.

## Supabase
- [ ] Review Row Level Security for every exposed table.
- [ ] Confirm public users cannot read admin-only data or modify catalog prices.
- [ ] Confirm server-side checkout recalculates prices from trusted database records.
- [ ] Keep service-role credentials server-side and out of browser bundles.
- [ ] Test admin access with a non-admin account.

## Operations
- [ ] Configure production environment variables in the hosting provider.
- [ ] Test the full outlet → catalog → cart → checkout flow on mobile.
- [ ] Verify error states for unavailable outlets and failed requests.
- [ ] Publish a privacy notice and a support contact.
- [ ] Do not advertise sample data as live inventory.
