# Demo catalog and outlet data boundaries

The bundled catalog and outlet records are demonstration data, not a live inventory feed or an official brand integration.

## Do not assume
- Menu availability is current.
- Prices match a real outlet.
- A listed outlet is open or accepting orders.
- Product names, images, or brand associations are approved by the respective brand.
- GPS distance means the outlet can fulfill a delivery request.

## Before a real deployment
- Replace or verify the sample catalog with data the operator is authorized to publish.
- Confirm prices and availability at checkout on the server.
- Verify outlet coordinates and operating hours with the outlet owner.
- Clearly label unavailable or unverified data.
- Obtain permission for logos, product images, and other third-party brand assets.

The demo dataset is useful for exercising the interface; it must not be presented as a verified national directory.

## Demo-to-production handoff

Keep demo and production configuration separate. Before enabling real orders, verify the catalog source, outlet ownership, contact destination, price calculation, and order confirmation flow with the operator.

Do not accept a client-submitted total as authoritative. Recalculate prices from trusted server-side data, and make the demo status visible anywhere sample records could be mistaken for a real offer.