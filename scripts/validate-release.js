import { readFile } from "node:fs/promises";

const packageJson = JSON.parse(await readFile("package.json", "utf8"));
const manifest = JSON.parse(await readFile("manifest.json", "utf8"));

if (!manifest.version || packageJson.version !== manifest.version) {
  throw new Error(
    `Version mismatch: package.json=${packageJson.version ?? "<missing>"} ` +
      `manifest.json=${manifest.version ?? "<missing>"}`,
  );
}

if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(manifest.version)) {
  throw new Error(`Invalid extension version: ${manifest.version}`);
}
