const BASE = "http://10.189.60.234:3000";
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
const names = html => {
  const set = new Set();
  for (const m of html.matchAll(/name="([^"]+)"/g)) if (!m[1].startsWith("$")) set.add(m[1]);
  return set;
};
const cookie = await login("+251911123456");
console.log("employer login cookie:", !!cookie);

const pj = await (await fetch(`${BASE}/employer/post-job`, { headers: { cookie } })).text();
const pjn = names(pj);
const needJob = ["requiredSkills","educationReq","experienceReq","workingHours","employmentType","duration","paymentFrequency","department"];
console.log("post-job missing:", needJob.filter(n => !pjn.has(n)));

const jobs = await (await fetch(`${BASE}/employer/jobs`, { headers: { cookie } })).text();
const editLink = jobs.match(/href="(\/employer\/jobs\/[^"]+\/edit)"/)?.[1];
console.log("jobs page:", jobs.includes("Actions") || jobs.includes("Archive") ? "has actions" : "NO ACTIONS", "editLink:", editLink ?? "none");

if (editLink) {
  const ep = await (await fetch(`${BASE}${editLink}`, { headers: { cookie } })).text();
  const en = names(ep);
  console.log("edit page:", ep.includes("Save Changes") ? "ok" : "missing", "fields:", ["requiredSkills","workingHours","paymentFrequency"].every(n => en.has(n)));
}

const ap = await (await fetch(`${BASE}/employer/applicants`, { headers: { cookie } })).text();
console.log("applicants has interview form:", ap.includes("interviewAt"), "| schedule label:", ap.includes("Schedule Interview"));

const prof = await (await fetch(`${BASE}/employer/profile`, { headers: { cookie } })).text();
const pn = names(prof);
console.log("profile editable:", prof.includes("Save Changes"), "fields:", ["contactPerson","employeeCount","businessType","tin"].every(n => pn.has(n)));
