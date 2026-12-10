// Quick sanity check: JS syntax + every service-worker shell file exists. Run: npm run check
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
process.chdir(new URL("..", import.meta.url).pathname); // works from any cwd
let fail = 0;
for (const f of readdirSync("www/js")) {
  try { execFileSync(process.execPath, ["--check", `www/js/${f}`]); console.log("ok   js/" + f); }
  catch (e) { fail++; console.error("FAIL js/" + f + "\n" + e.stderr); }
}
const sw = readFileSync("www/sw.js", "utf8");
const shell = JSON.parse(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1].replace(/,\s*]/, "]"));
for (const p of shell) {
  const path = p === "./" ? "www/index.html" : "www/" + p;
  if (!existsSync(path)) { fail++; console.error("MISSING " + path + " (listed in sw.js SHELL)"); }
}
console.log(fail ? `\n${fail} problem(s)` : "\nall good");
process.exit(fail ? 1 : 0);
