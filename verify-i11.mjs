const BASE = "http://10.189.207.102:3000";
async function login(phone) {
  const html = await (await fetch(`${BASE}/login`)).text();
  const form = [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0]).find(f => f.includes("phone"));
  const fd = new FormData();
  for (const m of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = m[0].match(/name="([^"]+)"/)?.[1];
    const value = m[0].match(/value="([^"]*)"/)?.[1] ?? "";
    if (name) fd.append(name, value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&"));
  }
  fd.append("phone", phone);
  fd.append("password", "demo1234");
  const res = await fetch(`${BASE}/login`, { method: "POST", body: fd, redirect: "manual" });
  return res.headers.get("set-cookie")?.split(";")[0];
}
const worker = await login("+251944000333");
const officer = await login("+251933000222");

for (const [who, cookie, path, need] of [
  ["worker", worker, "/messages", ["Block", "Report", 'type="file"', "attachment", "Search"]],
  ["worker", worker, "/support", ["TKT-", "Feedback", "FAQ"]],
  ["worker", worker, "/notifications", ["Notification"]],
  ["officer", officer, "/support", ["TKT-", "Assign", "WAITING", "Response"]],
  ["officer", officer, "/messages", ["Block", "Search"]],
]) {
  const r = await fetch(`${BASE}${path}`, { headers: { cookie } });
  const body = await r.text();
  const missing = need.filter(c => !body.toLowerCase().includes(c.toLowerCase()));
  console.log(who, path, "->", r.status, missing.length ? `MISSING: ${missing.join(", ")}` : "OK");
}
