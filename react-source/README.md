# Let's Go

Open this react-source folder in VS Code to edit React. For Live Server use index.html one level up.

## Edit React with instant updates

Install Node.js 22.12+ with npm, then choose **Terminal → New Terminal** in VS Code. Run these commands in the project folder.

```sh
npm install
npm run dev
```

Open the Local URL Vite prints, usually http://localhost:5173/. Save edits in src to see changes in the browser. Press Ctrl+C to stop Vite. The top-level index.html is the Vite entry point and needs Vite to load JSX.

Run `npm run build:live` to create a new live folder after editing. Copy its contents one level up to update the prebuilt app. Files under live are generated and will be replaced. Run `npm run build` for the normal production build in dist. Serve dist with a fallback to index.html for direct navigation. Run `node --test tests/*.js` for pricing tests.

## Demo details

This demo uses one shared profile per browser. Choose Login and then Demo login or Demo admin. The admin dashboard is also linked from the footer. Use fictional data. Login, OTP and password reset only simulate authentication. No actual card, UPI or bank credentials are needed. Credentials and contact fields are not written to localStorage. The catalogue, reviews, profile preferences, cart, trips and searches persist on this device. Clear site data to reset.

Try TRAVEL10, SUMMER15 or WELCOME500 in the cart. Try Simulate failure then Retry payment in checkout. The demo account dropdown and My Trips open the customer dashboard. The interface language selector covers primary navigation and category labels. Display currencies use illustrative rates. The separate converter requests Frankfurter exchange rates and package details request Open-Meteo weather. They fall back to example rates or a notice when offline. Some images illustrate a type of trip rather than the specific destination or property.

Search inventory, route combinations, schedules, prices, availability, reviews and checkout are illustrative. No payment or reservation is transmitted. The bundled Natural Earth map is illustrative. Check boundary requirements before public deployment.

## Integration

The place catalogue lives in public/places.json. src/service.js contains the Axios read and mock quote generator. Replace these with API requests and normalize API responses there. Move identity, cart ownership, authoritative quote validation and booking creation to authenticated server endpoints before accepting real orders. Only issue valid receipts after server confirmation.

Photo and map sources are listed in public/credits.txt.
