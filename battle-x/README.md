# BATTLE X — playable browser prototype

An original battle-royale themed web prototype. Includes a responsive landing page, mode selection, sample leaderboard/shop, and a Three.js training island with keyboard movement, mouse look, target practice, ammo and a shrinking safe-zone visual. A separate Socket.IO room server starter and Prisma PostgreSQL schema are included for the next multiplayer/backend stage.

## Requirements
- Node.js 20.9 or newer
- npm

## Run the website
1. Extract this folder.
2. Open a terminal in the `battle-x` folder.
3. Run `npm install`
4. Run `npm run dev`
5. Open `http://localhost:3000`

## Run the Socket.IO starter
In a second terminal, run `npm run server`. It listens on port 3001. The current browser demo does not yet connect to this server; the server is a foundation for a later multiplayer integration.

## Important prototype limits
- Training island bots are local practice targets, not real players or AI opponents.
- The leaderboard, coins, mission and shop are demonstration UI only. They are not saved to a database and purchases are disabled.
- Authentication, password reset, admin authorization, payments, ad network callbacks, matchmaking, authoritative combat and anti-cheat are not implemented. Do not launch this publicly or collect payments until those systems are implemented and security-tested.
- Never trust coin balances, match results or payment status sent by a browser. Verify payments server-side with the provider and award items only after verified webhooks.

## Next implementation milestones
1. Add authentication and account verification; hash passwords with Argon2id or bcrypt and use secure HTTP-only cookies.
2. Connect Prisma to PostgreSQL and persist profiles, match results and inventory.
3. Integrate the Socket.IO server with client-side room joining and server-authoritative movement.
4. Implement server-authoritative matchmaking, combat, safe-zone damage, rate limits and anti-cheat.
5. Add Paystack/Flutterwave checkout with signed webhook verification.
6. Integrate a permitted ad network's rewarded-ad callbacks; award rewards only after server-side verification.
7. Add admin roles, audit logs, moderation and privacy/terms pages.

## Project layout
- `app/` Next.js routes and global styles
- `components/GameShell.tsx` website interface
- `components/GameCanvas.tsx` Three.js practice scene
- `server/index.ts` Socket.IO room server starter
- `prisma/schema.prisma` PostgreSQL data model starter

## Monetization foundation (server-side integration required)

The EARN and ADMIN sections are included in the interface. The project now includes a Paystack checkout initializer, signature-verified Paystack webhook, idempotent rewarded-ad completion callback, database records for payments/subscriptions/ad rewards/sponsorships/cosmetics, and a role-protected revenue API.

### Configure
1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `WEB_ORIGIN`, `SESSION_SECRET`, `PAYSTACK_SECRET_KEY`, and `AD_REWARD_WEBHOOK_SECRET`.
2. Install the Prisma CLI as a development dependency if it is not already present: `npm install -D prisma`.
3. Generate and migrate the database: `npx prisma generate` then `npx prisma migrate dev --name monetization`.
4. Connect your authentication system so it issues the signed `bx_session` cookie described in `lib/session.ts` only after credential verification. Do not let the browser choose a user ID or role. Set owner accounts' `User.role` to `ADMIN` using a protected server-side admin seed process.
5. Set the Paystack webhook URL to `/api/payments/paystack/webhook`. Use Paystack test keys first. Checkout product codes accepted by `/api/payments/paystack/initialize` are `rookie-monthly`, `elite-yearly`, `ember-mask`, `night-ops`, and `volt-wrap`.
6. Configure an approved rewarded-ad provider's server-to-server callback to POST JSON `{ "userId": "...", "eventId": "unique-provider-event-id", "provider": "provider-name", "completed": true }` to `/api/ads/rewarded/complete`, signing the exact raw request body with HMAC-SHA256 and sending the hex digest in `x-battlex-signature`. The endpoint awards 25 coins once per unique event. Adapt the callback mapping to the selected provider's official verification mechanism before production.
7. Import actual ad network earnings as verified `AdRevenue` records and sponsor payments as `Sponsorship` records with `status: "PAID"`. Do not infer cash revenue from ad views or client-side events.

### Security and launch notes
- The Paystack secret and webhook secrets must remain server-only; never prefix them with `NEXT_PUBLIC_`.
- The webhook verifies Paystack's HMAC signature, checks the amount/currency/reference/metadata against the pending server-side transaction, and processes each reference once.
- The admin revenue endpoint requires a signed session for a database user whose role is `ADMIN`.
- The current UI's purchase buttons remain informational until connected to the authenticated checkout endpoint. Wire each button to POST its fixed product code to `/api/payments/paystack/initialize`, then redirect to the returned `authorizationUrl`.
- Flutterwave is not wired in this starter; add its server-side initialize/verify/webhook adapter before offering it as a checkout option.
- Rewarded ad inventory depends on approval and policies of the chosen ad network. Do not simulate ad completion or reward from a client-side button.
- Add consent management, privacy policy, terms, age-appropriate advertising controls, refund handling, fraud controls, rate limits, monitoring and a security review before public launch. No component measures or monetizes a player's mobile data usage.
