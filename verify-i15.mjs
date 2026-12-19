const BASE = "http://10.189.207.102:3000";
const html = await (await fetch(`${BASE}/login`)).text();
const form = [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0]).find(f => f.includes("phone"));
const fd = new FormData();
for (const m of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
  const name = m[0].match(/name="([^"]+)"/)?.[1];
  const value = m[0].match(/value="([^"]*)"/)?.[1] ?? "";
  if (name) fd.append(name, value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&"));
}
fd.append("phone", "+251933000222");
fd.append("password", "demo1234");
const res = await fetch(`${BASE}/login`, { method: "POST", body: fd, redirect: "manual" });
const cookie = res.headers.get("set-cookie")?.split(";")[0];
console.log("login:", res.status, res.headers.get("location"));

const checks = {
  "/labor": ["Local Labor Management", "Local Job Market", "Employment Statistics", "Broker Performance", "Compliance Records", "System Overview", "Demand vs Supply", "Demand by Profession", "Monthly Applications Trend", "Export CSV", "Apply"],
  "/reports": ["Reports", "Commission", "Export", "Print"],
  "/admin": ["Administration", "Users", "Audit", "Roles"],
  "/system": ["System", "Backup", "Security", "Activity"],
};
for (const [path, need] of Object.entries(checks)) {
  const r = await fetch(`${BASE}${path}`, { headers: { cookie }, redirect: "manual" });
  const body = r.status === 200 ? await r.text() : "";
  const missing = need.filter(c => !body.includes(c));
  console.log(path, "->", r.status, missing.length ? `MISSING: ${missing.join(", ")}` : "OK");
}
// exports
for (const p of ["/labor/export", "/reports/export", "/commissions/export"]) {
  const r = await fetch(`${BASE}${p}`, { headers: { cookie }, redirect: "manual" });
  const body = await r.text();
  console.log(p, "->", r.status, r.headers.get("content-type"), body.slice(0, 80).replace(/\n/g, " | "));
}
// filtered labor
const r = await fetch(`${BASE}/labor?from=2020-01-01&to=2030-01-01`, { headers: { cookie } });
const body = await r.text();
console.log("/labor filtered ->", r.status, body.includes("Demand vs Supply") ? "OK" : "MISSING demandVsSupply");
