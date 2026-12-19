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

const officer = await login("+251933000222");
const employer = await login("+251911123456");
const worker = await login("+251944000333");
console.log("logins:", !!officer, !!employer, !!worker);

// Officer view: full list with CTR numbers, broker col, dispute buttons
const off = await (await fetch(`${BASE}/agreements`, { headers: { cookie: officer } })).text();
console.log("CTR- numbers:", /CTR-\d+/.test(off));
console.log("broker col:", off.includes(">Broker<") || off.includes("Responsible Broker"));
console.log("dispute btn:", off.includes('value="DISPUTE"'));
console.log("resolve btn:", off.includes('value="RESOLVE"'));
console.log("expiring badge:", off.includes("Expiring Soon"));
console.log("amendment form:", off.includes('name="note"'));
console.log("signed doc upload:", off.includes('name="signedDoc"'));
console.log("broker select:", off.includes('name="brokerId"'));
console.log("new form fields:", ["startDate","endDate","probation","benefits","leavePolicy","workingHours","employerDuties","employeeDuties","terminationClause","disputeClause","salary"].every(n => off.includes(`name="${n}"`)));

// Employer view
const emp = await (await fetch(`${BASE}/agreements`, { headers: { cookie: employer } })).text();
console.log("employer page 200, has contracts:", emp.includes("CTR-") || emp.includes("List of Contracts"));

// Worker view
const wrk = await (await fetch(`${BASE}/agreements`, { headers: { cookie: worker } })).text();
console.log("worker page 200:", wrk.includes("Employment Contract"));

// Print page for first contract id
const m = off.match(/\/agreements\/([a-z0-9]+)\/print/);
if (m) {
  const pr = await (await fetch(`${BASE}/agreements/${m[1]}/print`, { headers: { cookie: worker } })).text();
  console.log("print page:", pr.includes("CTR-") || pr.includes("Contract"), "| clauses:", pr.includes("Termination") || pr.includes("termination"));
} else console.log("no print link found");
