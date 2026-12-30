# Arisan Circle — Rotating Savings for Pi Communities

Arisan Circle brings rotating savings groups (ROSCA / arisan) to Pi's verified-human
community: a circle creator invites Pi-authenticated members, everyone contributes Pi
each round through Pi payments, and the full pot rotates to one member per round with a
public ledger and on-time streaks — replacing the single trusted treasurer and WhatsApp
bookkeeping that cause fraud and disputes for hundreds of millions of savers across
Indonesia, the Philippines, Africa, and Latin America.

Built for the **Pi Next** hackathon (Judges' Pick). Outside Pi Browser the app runs in a
clearly labelled demo mode with simulated payments — no real Pi moves in demo mode.

## Try it

- Live demo (GitHub Pages): https://winterbearid.github.io/arisan-circle-pi/
- Local: `node app/server.js` then open http://localhost:8080/ (demo mode without a key)

## How it works

1. **Sign in with Pi** — Pi Authentication (`username`, `payments` scopes), so every seat
   is a verified human, not a fake account.
2. **Create a circle** — name, 3–12 members, contribution per round (Pi), weekly/monthly.
   Payout order = join order, fixed and public from day one.
3. **Invite members** with a share link; the circle starts when every seat is filled.
4. **Contribute** each round with a Pi payment (`Pi.createPayment`, server-side
   approve/complete handshake in `app/server.js`).
5. **Payout** — when the pot is full it is released to the member whose turn it is
   (app-to-user payment endpoint stub in `app/server.js`); the round advances and the
   public ledger records everything.
6. **Reputation** — on-time contribution streaks, visible before joining a circle.

## Layout

- `app/index.html` — mobile-first app (Home / Circle / Create / Ledger), Pi SDK wired
- `app/server.js` — backend stub: `/api/auth/verify`, `/api/payments/approve`,
  `/api/payments/complete`, `/api/payout`. Server API Key via `PI_API_KEY` env only —
  never in client code.
- `app/privacy.html` — privacy policy
- `app/logo.png`, `app/logo.svg`, `app/previews/` — logo and preview images
- `tests/logic.test.mjs` — local tests: `node tests/logic.test.mjs`

## Honest status

Hackathon build. Pi SDK runs in sandbox mode until the app is registered in the Pi
Developer Console and switched per console instructions; payments are tested on
testnet/sandbox first. The server is a handshake stub (amount/metadata verification
against a database is marked TODO before mainnet). No staking, no deposits.

Author: SUPRIADI A (Indonesia) · Contact: supriadiarifin01@gmail.com
