const BASE = "http://10.189.60.234:3000";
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

for (const path of ["/verification", "/verification?from=2020-01-01&to=2030-01-01&category=Construction", "/verification?category=Cleaning"]) {
  const r = await fetch(`${BASE}${path}`, { headers: { cookie } });
  const body = await r.text();
  const checks = [
    "Total Workers", "Total Employers", "Total Brokers", "Active Jobs",
    "Total Applications", "Successful Placements", "Pending Verifications",
    "Revenue / Commission", "Today's Job Postings", "Jobs This Month",
    "Applications This Month", "Placements This Month", "Active Accounts",
    "Inactive Accounts", "Open Complaints", "Open Support Tickets",
    "Total Commission", "Pending Commission", "Pending Payments", "Paid Revenue",
    "Pending Worker Registrations", "Pending Employer Verifications",
    "Pending Broker Verifications", "Recent System Activity",
    "Notifications &amp; Alerts", "Recent Job Postings", "Quick Access",
    "Generate Report",
  ];
  const missing = checks.filter(c => !body.includes(c));
  console.log(path, "->", r.status, missing.length ? `MISSING: ${missing.join(", ")}` : "ALL SECTIONS PRESENT");
}
