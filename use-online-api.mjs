// Run once from the main project folder: node use-online-api.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const pattern = /(["'`])http:\/\/(?:localhost|\$\{window\.location\.hostname\}):5000([^"'`]*)\1/g;

for (const name of readdirSync("src", { recursive: true })) {
  if (!/\.jsx?$/.test(name)) continue;
  const file = join("src", name);
  const code = readFileSync(file, "utf8");
  const updated = code.replace(pattern, "`${import.meta.env.VITE_API_URL}$2`");
  if (updated !== code) {
    writeFileSync(file, updated);
    console.log("Updated", file);
  }
}