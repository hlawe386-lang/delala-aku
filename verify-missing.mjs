const BASE = "http://10.189.60.234:3000";

function getActionFields(html) {
  // capture all <form> blocks
  return [...html.matchAll(/<form[^>]*>[\s\S]*?<\/form>/g)].map(m => m[0]);
}

function hiddenInputs(formHtml) {
  const out = {};
  for (const m of formHtml.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const tag = m[0];
    const name = tag.match(/name="([^"]+)"/)?.[1];
    const value = tag.match(/value="([^"]*)"/)?.[1] ?? "";
    if (name) out[name] = value.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  }
  return out;
}

async function login(phone, password) {
  const html = await (await fetch(`${BASE}/login`)).text();
  const form = getActionFields(html).find(f => f.includes('name="phone"') || f.includes("phone"));
  if (!form) throw new Error("login form not found");
  const fd = new FormData();
  Object.entries(hiddenInputs(form)).forEach(([k, v]) => fd.append(k, v));
  fd.append("phone", phone);
  fd.append("password", password);
  const res = await fetch(`${BASE}/login`, { method: "POST", body: fd, redirect: "manual" });
  const cookie = res.headers.get("set-cookie")?.split(";")[0];
  return { status: res.status, cookie, location: res.headers.get("location") };
}

async function get(path, cookie) {
  const res = await fetch(`${BASE}${path}`, { headers: { cookie }, redirect: "manual" });
  return { status: res.status, body: await res.text(), location: res.headers.get("location") };
}

// 1. worker login
const w = await login("+251944000333", "demo1234");
console.log("worker login:", w.status, w.location);
const wc = w.cookie;

// 2. settings page shows verification docs upload
const settings = await get("/settings", wc);
console.log("/settings:", settings.status,
  "hasDocsSection:", settings.body.includes("Verification Documents"),
  "hasFileInput:", settings.body.includes('type="file"'));

// 3. agreements page + print link
const agr = await get("/agreements", wc);
const printLink = agr.body.match(/href="(\/agreements\/[^"]+\/print)"/)?.[1];
console.log("/agreements:", agr.status, "printLink:", printLink ?? "NONE");

if (printLink) {
  const pr = await get(printLink, wc);
  console.log("print page:", pr.status,
    "hasWorker:", pr.body.includes("Mulugeta"),
    "hasSignatures:", pr.body.includes("ignature"));
}

// 4. upload a verification document (worker)
const settingsHtml = settings.body;
const upForm = getActionFields(settingsHtml).find(f => f.includes('name="document"'));
if (upForm) {
  const ufd = new FormData();
  Object.entries(hiddenInputs(upForm)).forEach(([k, v]) => ufd.append(k, v));
  const pdf = new Blob(["%PDF-1.4 fake test doc"], { type: "application/pdf" });
  ufd.append("document", new File([pdf], "test-id.pdf", { type: "application/pdf" }));
  const up = await fetch(`${BASE}/settings`, { method: "POST", body: ufd, redirect: "manual", headers: { cookie: wc } });
  console.log("doc upload POST:", up.status);
  const after = await get("/settings", wc);
  console.log("doc listed after upload:", after.body.includes("/uploads/"), after.body.match(/\/uploads\/[a-z0-9.-]+/i)?.[0] ?? "");
} else {
  console.log("upload form NOT FOUND in /settings html");
}

// 5. officer sees the doc link
const o = await login("+251933000222", "demo1234");
console.log("officer login:", o.status, o.location);
const ver = await get("/verification", o.cookie);
console.log("/verification:", ver.status,
  "hasUploadLink:", ver.body.includes("/uploads/"),
  "docLinkSample:", ver.body.match(/\/uploads\/[a-z0-9.-]+/i)?.[0] ?? "none");

// 6. employer post job has department field
const e = await login("+251911123456", "demo1234");
const post = await get("/employer/post-job", e.cookie);
console.log("/employer/post-job:", post.status, "hasDepartment:", post.body.includes('name="department"'));
