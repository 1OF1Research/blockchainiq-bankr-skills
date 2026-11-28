/**
 * Package validation: every skill folder must carry a SKILL.md whose
 * frontmatter has a name matching the folder and a non-empty description,
 * a catalog.json whose slug matches the folder, and a runnable paid-call
 * script. Offline; no network, no wallet, no payment.
 */
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = ["blockchainiq-brief", "blockchainiq-network", "blockchainiq-stablecoins"];

function frontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(match, "SKILL.md must open with a YAML frontmatter block");
  return match[1];
}

for (const slug of SKILLS) {
  test(`${slug}: SKILL.md frontmatter is valid and matches the folder`, () => {
    const md = readFileSync(join(root, slug, "SKILL.md"), "utf8");
    const fm = frontmatter(md);
    assert.match(fm, new RegExp(`^name:\\s*${slug}\\s*$`, "m"));
    const description = fm.match(/^description:\s*(.+)$/m);
    assert.ok(description && description[1].trim().length > 40, "description must be present and specific");
    assert.match(fm, /requires:/, "frontmatter must declare its requirements");
  });

  test(`${slug}: catalog.json parses and its slug matches the folder`, () => {
    const catalog = JSON.parse(readFileSync(join(root, slug, "catalog.json"), "utf8"));
    assert.equal(catalog.schemaVersion, 1);
    assert.equal(catalog.slug, slug);
    assert.match(catalog.install.command, new RegExp(`install the ${slug} skill from https://github\\.com/`));
  });

  test(`${slug}: paid-call script and references exist`, () => {
    assert.ok(existsSync(join(root, slug, "scripts", "paid-call.mjs")));
    assert.ok(existsSync(join(root, slug, "references", "resources.md")));
    const script = readFileSync(join(root, slug, "scripts", "paid-call.mjs"), "utf8");
    assert.match(script, /WALLET_PRIVATE_KEY/, "script must take the key from the environment");
    assert.ok(!/0x[0-9a-fA-F]{64}/.test(script), "script must not contain a private key");
  });
}
