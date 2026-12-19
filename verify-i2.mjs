const BASE = "http://10.189.60.234:3000";
function fields(html, marker) {
  const form = [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0])
    .find(f => f.includes(marker)) ?? [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0])[0];
  const out = {};
  for (const m of form.matchAll(/<input[^>]*>/g)) {
    const name = m[0].match(/name="([^"]+)"/)?.[1];
    if (name && !name.startsWith("$")) out[name] = true;
  }
  for (const m of form.matchAll(/<select[^>]*name="([^"]+)"/g)) out[m[1]] = true;
  for (const m of form.matchAll(/<textarea[^>]*name="([^"]+)"/g)) out[m[1]] = true;
  return out;
}
const dec = s => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

// registration form fields
const reg = await (await fetch(`${BASE}/register/worker`)).text();
const rf = fields(reg, 'name="occupation"');
const needed = ["fullName","phone","password","email","dob","gender","altPhone","idType","idNumber","address","kebele","occupation","skills","education","experience","workHistory","expectedSalary","jobType","availability","availabilityDate","location","photo","cv"];
console.log("register missing:", needed.filter(n => !rf[n]));

// worker profile edit fields
const html = await (await fetch(`${BASE}/login`)).text();
const form = [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0])[0];
const fd = new FormData();
for (const m of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
  const n = m[0].match(/name="([^"]+)"/)?.[1]; const v = dec(m[0].match(/value="([^"]*)"/)?.[1] ?? "");
  if (n) fd.append(n, v);
}
fd.append("phone", "+251944000333"); fd.append("password", "demo1234");
const res = await fetch(`${BASE}/login`, { method: "POST", body: fd, redirect: "manual" });
const cookie = res.headers.get("set-cookie")?.split(";")[0];
console.log("login:", res.status);

const prof = await (await fetch(`${BASE}/worker/profile`, { headers: { cookie } })).text();
const pf = fields(prof, 'name="occupation"');
console.log("profile missing:", needed.filter(n => !pf[n] && n !== "password" && n !== "fullName" && n !== "phone" && n !== "email"));
console.log("profile shows status:", prof.includes("VERIFIED") || prof.includes("PENDING") || prof.includes("AVAILABLE"));
