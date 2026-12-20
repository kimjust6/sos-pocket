import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import PocketBase from "pocketbase";

/**
 * Push local PocketBase collection schemas/rules and pb_hooks (including PocketPages files)
 * to the production instance.
 *
 * Usage:
 *   npm run push -- [--dry-run] [--yes] [--delete-missing]
 *
 * Environment variables (.env / .env.local):
 *   Source (local):
 *     NEXT_PUBLIC_POCKETBASE_LOCAL_URL (default: http://localhost:8090)
 *     PB_LOCAL_EMAIL / PB_LOCAL_PASSWORD (default: admin@sos.local / admin123456)
 *     PB_LOCAL_TOKEN (optional superuser token)
 *     PB_HOOKS_SRC (default: ./pocketbase/pb_hooks)
 *   Target (prod):
 *     PB_PROD_URL | NEXT_PUBLIC_POCKETBASE_PROD_URL | PB_TYPEGEN_URL
 *     PB_PROD_EMAIL / PB_PROD_PASSWORD (or PB_TYPEGEN_EMAIL / PB_TYPEGEN_PASSWORD)
 *     PB_PROD_TOKEN (or PB_TYPEGEN_TOKEN)
 *     PB_HOOKS_DEST | PB_PAGES_DEST (e.g. user@host:/opt/pocketbase/pb_hooks or local path)
 */

function loadEnvFile(filename) {
  const filePath = resolve(process.cwd(), filename);
  if (!existsSync(filePath)) return;

  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseFlags(argv) {
  const flags = new Set(argv.slice(2));
  if (flags.has("--help") || flags.has("-h")) {
    console.log(`Usage: npm run push -- [options]

Options:
  --dry-run         Show collection diff and hooks sync preview without modifying prod
  --yes, -y         Skip confirmation prompt
  --delete-missing  Allow deleting prod collections/files absent from local
  --help, -h        Show this help message`);
    process.exit(0);
  }

  return {
    dryRun: flags.has("--dry-run"),
    yes: flags.has("--yes") || flags.has("-y"),
    deleteMissing: flags.has("--delete-missing"),
  };
}

async function authenticateSuperuser(pb, { email, password, token, label }) {
  if (token) {
    pb.authStore.save(token, null);
    return;
  }

  if (!email || !password) {
    throw new Error(
      `Missing superuser credentials for ${label}. Set email/password or token in .env.`
    );
  }

  try {
    await pb.collection("_superusers").authWithPassword(email, password);
  } catch (err) {
    if (err?.status === 404) {
      await pb.admins.authWithPassword(email, password);
    } else {
      throw err;
    }
  }
}

function summarizeDiff(localCols, prodCols, deleteMissing) {
  const prodByName = new Map(prodCols.map((c) => [c.name, c]));
  const localByName = new Map(localCols.map((c) => [c.name, c]));

  const toCreate = [];
  const toUpdate = [];
  const unchanged = [];
  const missingLocally = [];

  for (const local of localCols) {
    const prod = prodByName.get(local.name);
    if (!prod) {
      toCreate.push(local.name);
      continue;
    }

    const rulesChanged =
      local.listRule !== prod.listRule ||
      local.viewRule !== prod.viewRule ||
      local.createRule !== prod.createRule ||
      local.updateRule !== prod.updateRule ||
      local.deleteRule !== prod.deleteRule;

    const fieldsChanged =
      JSON.stringify(local.fields ?? local.schema ?? []) !==
      JSON.stringify(prod.fields ?? prod.schema ?? []);

    const indexesChanged =
      JSON.stringify(local.indexes ?? []) !==
      JSON.stringify(prod.indexes ?? []);

    if (rulesChanged || fieldsChanged || indexesChanged) {
      const reasons = [];
      if (fieldsChanged) reasons.push("fields");
      if (rulesChanged) reasons.push("rules");
      if (indexesChanged) reasons.push("indexes");
      toUpdate.push({ name: local.name, reasons });
    } else {
      unchanged.push(local.name);
    }
  }

  for (const prod of prodCols) {
    if (!localByName.has(prod.name)) {
      missingLocally.push(prod.name);
    }
  }

  console.log("\nCollection diff (local -> prod):");
  console.log(
    `  Create (${toCreate.length}): ${
      toCreate.length ? toCreate.join(", ") : "none"
    }`
  );
  console.log(
    `  Update (${toUpdate.length}): ${
      toUpdate.length
        ? toUpdate.map((u) => `${u.name} [${u.reasons.join("+")}]`).join(", ")
        : "none"
    }`
  );
  console.log(`  Unchanged (${unchanged.length})`);
  if (missingLocally.length > 0) {
    console.log(
      `  Prod-only (${missingLocally.length}, ${
        deleteMissing ? "WILL DELETE" : "preserved"
      }): ${missingLocally.join(", ")}`
    );
  }

  return {
    hasChanges:
      toCreate.length > 0 ||
      toUpdate.length > 0 ||
      (deleteMissing && missingLocally.length > 0),
  };
}

async function confirmPrompt(message) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(`${message} [y/N] `);
    return answer.trim().toLowerCase() === "y";
  } finally {
    rl.close();
  }
}

function isRemoteTarget(dest) {
  return /^[^/\\]+:/.test(dest) || dest.startsWith("ssh://");
}

async function syncHooksAndPages({ dryRun, yes, deleteMissing }) {
  const srcDir = resolve(
    process.cwd(),
    process.env.PB_HOOKS_SRC || "./pocketbase/pb_hooks"
  );
  const dest = (
    process.env.PB_HOOKS_DEST ||
    process.env.PB_PAGES_DEST ||
    ""
  ).trim();

  if (!existsSync(srcDir)) {
    console.log(`\nHooks source not found (${srcDir}). Skipping file sync.`);
    return;
  }

  if (!dest) {
    console.log(
      "\nPB_HOOKS_DEST is not set. Skipping pb_hooks / PocketPages file sync."
    );
    return;
  }

  console.log(`\nHooks & PocketPages sync:`);
  console.log(`  Source: ${srcDir}`);
  console.log(`  Target: ${dest}`);

  const remote = isRemoteTarget(dest);
  const resolvedDest = remote ? dest : resolve(process.cwd(), dest);

  if (dryRun && !remote) {
    console.log(`\n[dry-run] Would copy ${srcDir} -> ${resolvedDest}`);
    return;
  }

  if (!dryRun && !yes) {
    const confirmed = await confirmPrompt(
      `\nSync pb_hooks & PocketPages files to ${resolvedDest}?`
    );
    if (!confirmed) {
      console.log("Skipped hooks sync.");
      return;
    }
  }

  if (remote) {
    const args = ["-avz", "--exclude=.gitkeep"];
    if (dryRun) args.push("--dry-run");
    if (deleteMissing) args.push("--delete");
    args.push(`${srcDir.replace(/\/+$/, "")}/`, `${dest.replace(/\/+$/, "")}/`);

    const result = spawnSync("rsync", args, { stdio: "inherit" });
    if (result.error) {
      throw new Error(`Failed to run rsync: ${result.error.message}`);
    }
    if (result.status !== 0) {
      throw new Error(`rsync exited with code ${result.status}`);
    }
    console.log(
      dryRun
        ? "\n[dry-run] Hooks & PocketPages sync preview complete."
        : "\nSuccessfully synced pb_hooks & PocketPages files."
    );
    return;
  }

  mkdirSync(resolvedDest, { recursive: true });
  cpSync(srcDir, resolvedDest, {
    recursive: true,
    filter: (src) => !src.endsWith(".gitkeep"),
  });
  console.log(
    `\nSuccessfully copied pb_hooks & PocketPages files to ${resolvedDest}.`
  );
}

async function main() {
  loadEnvFile(".env");
  loadEnvFile(".env.local");

  const { dryRun, yes, deleteMissing } = parseFlags(process.argv);

  const localUrl =
    process.env.PB_LOCAL_URL ||
    process.env.NEXT_PUBLIC_POCKETBASE_LOCAL_URL ||
    "http://localhost:8090";

  const prodUrl =
    process.env.PB_PROD_URL ||
    process.env.NEXT_PUBLIC_POCKETBASE_PROD_URL ||
    process.env.PB_TYPEGEN_URL;

  if (!prodUrl) {
    throw new Error(
      "Missing target prod URL. Set PB_PROD_URL or NEXT_PUBLIC_POCKETBASE_PROD_URL in .env."
    );
  }

  if (localUrl.replace(/\/+$/, "") === prodUrl.replace(/\/+$/, "")) {
    throw new Error(
      `Refusing to push: source and target URLs are identical (${prodUrl}).`
    );
  }

  const localPb = new PocketBase(localUrl);
  const prodPb = new PocketBase(prodUrl);

  console.log(`Source (local): ${localUrl}`);
  console.log(`Target (prod):  ${prodUrl}`);

  await authenticateSuperuser(localPb, {
    email: process.env.PB_LOCAL_EMAIL || "admin@sos.local",
    password: process.env.PB_LOCAL_PASSWORD || "admin123456",
    token: process.env.PB_LOCAL_TOKEN,
    label: "local PocketBase",
  });

  await authenticateSuperuser(prodPb, {
    email: process.env.PB_PROD_EMAIL || process.env.PB_TYPEGEN_EMAIL,
    password: process.env.PB_PROD_PASSWORD || process.env.PB_TYPEGEN_PASSWORD,
    token: process.env.PB_PROD_TOKEN || process.env.PB_TYPEGEN_TOKEN,
    label: "prod PocketBase",
  });

  const [localCollections, prodCollections] = await Promise.all([
    localPb.collections.getFullList({ sort: "name" }),
    prodPb.collections.getFullList({ sort: "name" }),
  ]);

  const { hasChanges } = summarizeDiff(
    localCollections,
    prodCollections,
    deleteMissing
  );

  if (!hasChanges) {
    console.log("\nProd collections already match local. Nothing to push.");
  } else if (dryRun) {
    console.log("\n[dry-run] No collection changes applied to prod.");
  } else {
    let applyCollections = true;
    if (!yes) {
      applyCollections = await confirmPrompt(
        `\nApply these collection changes to ${prodUrl}?`
      );
    }
    if (applyCollections) {
      await prodPb.collections.import(localCollections, deleteMissing);
      console.log("\nSuccessfully pushed PocketBase collections to prod.");
    } else {
      console.log("Skipped collection push.");
    }
  }

  await syncHooksAndPages({ dryRun, yes, deleteMissing });
}

main().catch((err) => {
  console.error("\npb:push failed:", err?.message || err);
  process.exit(1);
});
