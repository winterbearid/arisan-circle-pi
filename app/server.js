// Arisan Circle backend stub — Pi Platform API handshake.
// Run: PI_API_KEY=<server key from Developer Console> node server.js
// The Server API Key must NEVER ship in client code.
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const API = "https://api.minepi.com/v2";
const KEY = process.env.PI_API_KEY || "";
const PORT = process.env.PORT || 8080;

async function pi(pathname, opts = {}) {
  const r = await fetch(API + pathname, {
    ...opts,
    headers: { Authorization: "Key " + KEY, "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Pi API " + r.status + ": " + JSON.stringify(body));
  return body;
}
const readBody = req => new Promise(res => { let d = ""; req.on("data", c => d += c); req.on("end", () => res(JSON.parse(d || "{}"))); });
const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  try {
    if (req.method === "POST" && req.url === "/api/auth/verify") {
      const { accessToken } = await readBody(req);
      const me = await fetch(API + "/me", { headers: { Authorization: "Bearer " + accessToken } }).then(r => r.json());
      return send(res, 200, { uid: me.uid, username: me.username });
    }
    if (req.method === "POST" && req.url === "/api/payments/approve") {
      const { paymentId } = await readBody(req);
      // TODO before mainnet: verify amount/metadata match the circle round in DB.
      return send(res, 200, await pi(`/payments/${paymentId}/approve`, { method: "POST" }));
    }
    if (req.method === "POST" && req.url === "/api/payments/complete") {
      const { paymentId, txid } = await readBody(req);
      return send(res, 200, await pi(`/payments/${paymentId}/complete`, { method: "POST", body: JSON.stringify({ txid }) }));
    }
    // App-to-User payout of a full pot (called only when every member contributed).
    if (req.method === "POST" && req.url === "/api/payout") {
      const { uid, amount, memo, metadata } = await readBody(req);
      const payment = await pi("/payments", { method: "POST", body: JSON.stringify({ payment: { amount, memo, metadata, uid } }) });
      return send(res, 200, payment); // then submit blockchain tx + /complete per Pi A2U flow
    }
    const rel = req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0].slice(1));
    const full = path.resolve(__dirname, rel);
    if (full.startsWith(__dirname + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile()) {
      const types = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".js": "text/javascript", ".json": "application/json" };
      res.writeHead(200, { "Content-Type": types[path.extname(full)] || "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(full));
    }
    send(res, 404, { error: "not found" });
  } catch (e) { send(res, 500, { error: e.message }); }
}).listen(PORT, () => console.log("Arisan Circle on :" + PORT + (KEY ? "" : " (demo: no PI_API_KEY)")));
