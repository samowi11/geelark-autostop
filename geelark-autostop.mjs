const TZ = "Europe/Prague";const TZ = "Europe/Prague";const NIGHT_START = 23;const NIGHT_END = 7;const MAX_RUNTIME_MIN = 120; // ve dne: telefon bezici dele nez 120 min se stopne (publishing muze trvat)const CHECK_EVERY_MIN = 10;const STATE_FILE = new URL("./autostop-state.json", import.meta.url).pathname;const API = "https://openapi.geelark.com/open/v1";const TOKEN = process.env.GEELARK_TOKEN;if (!TOKEN) { console.error("Chybi GEELARK_TOKEN"); process.exit(1); }import { randomUUID } from "node:crypto";import { readFileSync, writeFileSync } from "node:fs";async function geelark(path, body) {  const res = await fetch(API + path, {    method: "POST",    headers: {      "Authorization": "Bearer " + TOKEN,      "Content-Type": "application/json",      "traceId": randomUUID(),    },    body: JSON.stringify(body || {}),  });  const j = await res.json().catch(() => ({}));  if (j.code !== 0) throw new Error(path + " code=" + j.code + " msg=" + (j.msg || ""));  return j;}const hour = new Date(new Date().toLocaleString("en-US", { timeZone: TZ })).getHours();const isNight = hour >= NIGHT_START || hour < NIGHT_END;const list = await geelark("/phone/list", { pageNo: 1, pageSize: 100 });const items = (list.data && list.data.items) || [];const running = items.filter((p) => p.status === 0);const TZ = "Europe/Prague";const TZ = "Europe/Prague";
const NIGHT_START = 22;
const NIGHT_END = 7;
const MAX_RUNTIME_MIN = 120; // ve dne: telefon bezici dele nez 120 min se stopne (publishing muze trvat)
const CHECK_EVERY_MIN = 10;
const STATE_FILE = new URL("./autostop-state.json", import.meta.url).pathname;

const API = "https://openapi.geelark.com/open/v1";
const TOKEN = process.env.GEELARK_TOKEN;
if (!TOKEN) { console.error("Chybi GEELARK_TOKEN"); process.exit(1); }

import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

async function geelark(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + TOKEN,
      "Content-Type": "application/json",
      "traceId": randomUUID(),
    },
    body: JSON.stringify(body || {}),
  });
  const j = await res.json().catch(() => ({}));
  if (j.code !== 0) throw new Error(path + " code=" + j.code + " msg=" + (j.msg || ""));
  return j;
}

const hour = new Date(new Date().toLocaleString("en-US", { timeZone: TZ })).getHours();
const isNight = hour >= NIGHT_START || hour < NIGHT_END;

const list = await geelark("/phone/list", { pageNo: 1, pageSize: 100 });
const items = (list.data && list.data.items) || [];
const running = items.filter((p) => p.status === 0);

let prev = {};
try { prev = JSON.parse(readFileSync(STATE_FILE, "utf8")); } catch (e) {}

const toStop = [];
const next = {};
for (const p of running) {
  const id = String(p.id);
  const name = p.serialName || id;
  if (isNight) { toStop.push(p); console.log(name + ": noc -> stop"); continue; }
  const mins = (typeof prev[id] === "number" ? prev[id] : 0) + CHECK_EVERY_MIN;
  if (mins >= MAX_RUNTIME_MIN) { toStop.push(p); console.log(name + ": bezelo ~" + mins + " min -> stop"); }
  else { next[id] = mins; }
}

if (toStop.length) {
  await geelark("/phone/stop", { ids: toStop.map((p) => p.id) });
  console.log("STOPNUTO: " + toStop.map((p) => p.serialName || p.id).join(", "));
} else {
  console.log("OK, bezi " + running.length + ", nic ke stopu" + (isNight ? " (noc)" : ""));
}

writeFileSync(STATE_FILE, JSON.stringify(next, null, 1));
