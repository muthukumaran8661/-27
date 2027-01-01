import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

function loadEnvFileSync(envPath) {
  return fs
    .readFile(envPath, "utf8")
    .then((content) => {
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eqIdx = line.indexOf("=");
        if (eqIdx === -1) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!(key in process.env)) {
          process.env[key] = val;
        }
      }
    })
    .catch(() => {
      // .env.local is optional if env vars are already exported in the shell
    });
}

function derivePasswordHash() {
  const existingHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (existingHash && existingHash.includes(":")) {
    return existingHash;
  }
  const plainPassword = process.env.ADMIN_PASSWORD;
  if (!plainPassword) {
    throw new Error(
      "Missing ADMIN_PASSWORD or ADMIN_PASSWORD_HASH environment variable."
    );
  }
  if (plainPassword.length < 6) {
    throw new Error("ADMIN_PASSWORD must be at least 6 characters long.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  const rootDir = process.cwd();
  await loadEnvFileSync(path.join(rootDir, ".env.local"));

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || email.length < 3) {
    throw new Error("Please provide a valid ADMIN_EMAIL or username environment variable.");
  }

  const passwordHash = derivePasswordHash();
  const nowIso = new Date().toISOString();

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (supabaseUrl && supabaseKey) {
    const sb = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: existing, error: fetchErr } = await sb
      .from("admins")
      .select("id, email, role")
      .ilike("email", email)
      .maybeSingle();

    if (fetchErr) {
      throw new Error(`Supabase query failed: ${fetchErr.message}`);
    }

    if (existing) {
      const { error: updateErr } = await sb
        .from("admins")
        .update({
          password_hash: passwordHash,
          role: "ADMIN",
          updated_at: nowIso,
        })
        .eq("id", existing.id);
      if (updateErr) throw new Error(updateErr.message);
      console.log(`Updated existing ADMIN account in Supabase: ${email}`);
    } else {
      const { error: insertErr } = await sb.from("admins").insert({
        email,
        password_hash: passwordHash,
        role: "ADMIN",
        created_at: nowIso,
        updated_at: nowIso,
      });
      if (insertErr) throw new Error(insertErr.message);
      console.log(`Initialized new ADMIN account in Supabase: ${email}`);
    }
    return;
  }

  // Local JSON persistent store mode — preserve all existing registrations & site content!
  const dataDir = path.join(rootDir, "data");
  const storePath = path.join(dataDir, "aathirai-store.json");
  await fs.mkdir(dataDir, { recursive: true });

  let store = {};
  try {
    const raw = await fs.readFile(storePath, "utf8");
    store = JSON.parse(raw);
  } catch {
    store = {};
  }

  const admins = Array.isArray(store.admins) ? store.admins : [];
  const existingIdx = admins.findIndex(
    (a) => String(a.email ?? "").trim().toLowerCase() === email
  );

  if (existingIdx >= 0) {
    admins[existingIdx] = {
      ...admins[existingIdx],
      email,
      passwordHash,
      role: "ADMIN",
      updatedAt: nowIso,
    };
    console.log(`Updated existing ADMIN account in local store: ${email}`);
  } else {
    admins.push({
      id: crypto.randomUUID(),
      email,
      passwordHash,
      role: "ADMIN",
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    console.log(`Initialized new ADMIN account in local store: ${email}`);
  }

  store.admins = admins;
  const registrationsCount = Array.isArray(store.registrations)
    ? store.registrations.length
    : 0;

  const tmpPath = `${storePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tmpPath, storePath);

  console.log(
    `Done. Total ADMIN accounts: ${admins.length} | Preserved student registrations: ${registrationsCount}`
  );
}

main().catch((err) => {
  console.error("Admin initialization failed:", err.message);
  process.exit(1);
});
