// Backs up dev.db to backups/dev-<timestamp>.db
const fs = require("fs");
const path = require("path");

const src = path.join(__dirname, "dev.db");
const dir = path.join(__dirname, "backups");
fs.mkdirSync(dir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const dest = path.join(dir, `dev-${stamp}.db`);
fs.copyFileSync(src, dest);
console.log(`Backup written: ${dest}`);

// keep last 30 backups
const files = fs.readdirSync(dir).filter((f) => f.startsWith("dev-")).sort();
for (const old of files.slice(0, Math.max(0, files.length - 30))) {
  fs.unlinkSync(path.join(dir, old));
}
