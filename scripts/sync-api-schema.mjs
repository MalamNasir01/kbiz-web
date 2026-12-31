#!/usr/bin/env node
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const schemaPath = resolve(root, "openapi/schema.yaml");
const lockPath = resolve(root, "openapi/schema.lock.json");
const outPath = resolve(root, "app/api/schema.d.ts");
const backendSchemaPath = resolve(root, "../kbiz-Backend/openapi/schema.yaml");

const mode = process.argv[2] || "--generate";

function sha256(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function generateTypes(targetPath) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const bin = resolve(root, "node_modules/.bin/openapi-typescript");
  execFileSync(bin, [schemaPath, "-o", targetPath], { stdio: "inherit" });
}

if (mode === "--sync") {
  if (!existsSync(backendSchemaPath)) {
    console.error(`Backend schema not found at ${backendSchemaPath}`);
    process.exit(1);
  }
  mkdirSync(dirname(schemaPath), { recursive: true });
  copyFileSync(backendSchemaPath, schemaPath);
  const digest = sha256(schemaPath);
  writeFileSync(
    lockPath,
    JSON.stringify({ schemaSha256: digest, source: "kbiz-Backend/openapi/schema.yaml" }, null, 2) + "\n",
  );
  generateTypes(outPath);
  console.log(`Synced OpenAPI schema (${digest.slice(0, 12)}) and regenerated ${outPath}`);
} else if (mode === "--generate") {
  generateTypes(outPath);
} else if (mode === "--check") {
  if (!existsSync(schemaPath) || !existsSync(lockPath) || !existsSync(outPath)) {
    console.error("Missing OpenAPI schema, lockfile, or generated client.");
    process.exit(1);
  }
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  const actualHash = sha256(schemaPath);
  if (lock.schemaSha256 !== actualHash) {
    console.error("openapi/schema.lock.json does not match openapi/schema.yaml.");
    process.exit(1);
  }
  const tmpOut = resolve(root, ".tmp-schema-check.d.ts");
  try {
    generateTypes(tmpOut);
    if (readFileSync(tmpOut, "utf8") !== readFileSync(outPath, "utf8")) {
      console.error("app/api/schema.d.ts is out of date. Run: npm run api:generate");
      process.exit(1);
    }
    console.log(`OK: Generated API client matches schema (${actualHash.slice(0, 12)})`);
  } finally {
    if (existsSync(tmpOut)) {
      const { unlinkSync } = await import("node:fs");
      unlinkSync(tmpOut);
    }
  }
}
