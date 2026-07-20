import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const extensionDir = resolve(root, "extension");
const manifestPath = resolve(extensionDir, "manifest.json");
const workerPath = resolve(extensionDir, "service-worker.js");

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));

const errors = [];

if (manifest.manifest_version !== 3) errors.push("manifest_version must be 3");
if (manifest.version !== packageJson.version) {
  errors.push(`version mismatch: manifest=${manifest.version}, package=${packageJson.version}`);
}
if (manifest.background?.service_worker !== "service-worker.js") {
  errors.push("background.service_worker must point to service-worker.js");
}
if (manifest.omnibox?.keyword !== "fz") errors.push("omnibox keyword must be fz");

for (const permission of ["bookmarks", "history", "search"]) {
  if (!manifest.permissions?.includes(permission)) {
    errors.push(`missing required permission: ${permission}`);
  }
}

for (const size of [16, 32, 48, 128]) {
  const relative = manifest.icons?.[String(size)];
  if (!relative) {
    errors.push(`missing manifest icon entry: ${size}`);
    continue;
  }
  try {
    const info = await stat(resolve(extensionDir, relative));
    if (!info.isFile()) errors.push(`icon is not a file: ${relative}`);
  } catch {
    errors.push(`icon file not found: ${relative}`);
  }
}

const workerText = await readFile(workerPath, "utf8");
if (/https?:\/\//i.test(workerText.replace(/https?:\\\/\\\//g, ""))) {
  errors.push("service worker appears to contain a remote HTTP(S) URL");
}

const syntax = spawnSync(process.execPath, ["--check", workerPath], {
  encoding: "utf8"
});
if (syntax.status !== 0) {
  errors.push(syntax.stderr.trim() || "service-worker.js syntax check failed");
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`OmniFZF ${manifest.version}: checks passed`);
