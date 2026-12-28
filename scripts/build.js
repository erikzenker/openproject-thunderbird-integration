import { execSync } from "node:child_process";

try {
  execSync("npm run build --silent", { stdio: "inherit" });
  console.log(`[${new Date().toLocaleTimeString()}] built openproject-thunderbird-integration.xpi`);
} catch {
  console.error("Build failed");
}
