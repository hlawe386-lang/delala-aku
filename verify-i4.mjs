const BASE = "http://10.189.200.81:3000";
const dec = s => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
async function login(phone) {
  const html = await (await fetch(`${BASE}/login`)).text();
  const form = [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0])[0];
  const fd = new FormData();
  for (const m of form.matchAll(/<input[^>]*>/g)) {
    const n = m[0].match(/name="([^"]+)"/)?.[1];
    if (n?.startsWith("$")) fd.append(n, dec(m[0].match(/value="([^"]*)"/)?.[1] ?? ""));
  }
  fd.append("phone", phone); fd.append("password", "demo1234");
  const res = await fetch(`${BASE}/login`, { method: "POST", body: fd, redirect: "manual" });
  return res.headers.get("set-cookie")?.split(";")[0];
}

// 1. broker registration page fields
const reg = await (await fetch(`${BASE}/register/broker`)).text();
const names = new Set([...reg.matchAll(/name="([^"]+)"/g)].map(m => m[1]).filter(n => !n.startsWith("$")));
const need = ["fullName","phone","password","email","idType","idNumber","address","bio"];
console.log("broker register missing:", need.filter(n => !names.has(n)));

// 2. broker login -> referrals page
const cookie = await login("+251922000111");
console.log("broker login:", !!cookie);
const refs = await (await fetch(`${BASE}/broker/referrals`, { headers: { cookie } })).text();
console.log("referrals: refCode col:", refs.includes("REF-"), "| placement form:", refs.includes("placementStatus"), "| worker select:", refs.includes('name="workerId"'));

const dash = await (await fetch(`${BASE}/broker`, { headers: { cookie } })).text();
console.log("dashboard shows broker code:", /DLB-\d+/.test(dash), dash.match(/DLB-\d+/)?.[0]);
