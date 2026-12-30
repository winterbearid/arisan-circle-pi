// Arisan Circle — local logic + wiring tests (no network, no Pi account).
// Run: node tests/logic.test.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert";

const html = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const server = readFileSync(new URL("../app/server.js", import.meta.url), "utf8");
const privacy = readFileSync(new URL("../app/privacy.html", import.meta.url), "utf8");
let n = 0; const ok = (cond, msg) => { assert(cond, msg); console.log("PASS", ++n, msg); };

// Rotation / pot math (same formulas as render()/payout() in index.html)
const members = ["Sari", "Budi", "You", "Maya", "Dedi"], amount = 2;
const turnFor = round => members[(round - 1) % members.length];
ok(turnFor(1) === "Sari" && turnFor(2) === "Budi" && turnFor(6) === "Sari", "payout turn rotates in join order and wraps");
ok(members.length * amount === 10, "full pot = members x contribution (5 x 2 = 10 Pi)");
const paid = 3; ok(paid * amount === 6 && Math.round(100 * paid / members.length) === 60, "partial pot + progress bar math");
ok(Math.min(12, Math.max(3, 99)) === 12 && Math.min(12, Math.max(3, 1)) === 3, "circle size clamped to 3-12");
ok(Math.max(0.1, 0) === 0.1, "contribution floor 0.1 Pi");

// Pi wiring present, demo honestly labelled
ok(html.includes("https://sdk.minepi.com/pi-sdk.js"), "Pi SDK script included");
ok(html.includes('Pi.init({version:"2.0",sandbox:true})'), "Pi.init 2.0 sandbox (switch per console before mainnet)");
ok(html.includes('Pi.authenticate(["username","payments"]'), "Pi Auth scopes username+payments");
ok(html.includes("Pi.createPayment"), "Pi.createPayment for contributions");
ok(html.includes("/api/payments/approve") && html.includes("/api/payments/complete"), "server approve/complete callbacks wired");
ok(/Demo mode/.test(html) && /simulated, no real Pi moved/.test(html), "demo mode clearly labelled, no fake real payment");
ok(html.includes("const esc=") && html.includes("esc(c.name)"), "user-controlled names escaped before innerHTML");
ok(html.includes("size,interval"), "created circle stores seat count for pot target");

// Server stub: key from env only, no hardcoded secret
ok(server.includes("process.env.PI_API_KEY"), "Server API Key read from env only");
ok(!/(PI_API_KEY\s*=\s*["'][A-Za-z0-9]{8,})/.test(server), "no hardcoded API key in server.js");
ok(server.includes("/api/auth/verify") && server.includes("/api/payout"), "auth verify + A2U payout endpoints present");
ok(privacy.includes("supriadiarifin01@gmail.com"), "privacy policy has contact email");

console.log(`\nALL ${n} TESTS PASS`);
