import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_SEED_DATA } from "./seed-data";
import type {
  AdminRecord,
  ContactSettings,
  GalleryItem,
  RegistrationRecord,
  ScheduleItem,
  SiteDataStore,
  Sponsor,
  SymposiumEvent,
  TeamMember,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "aathirai-store.json");

let supabaseClientCache: SupabaseClient | null | undefined;

export function getStorageMode(): "supabase" | "local-json" {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && key ? "supabase" : "local-json";
}

function getSupabase(): SupabaseClient | null {
  if (supabaseClientCache !== undefined) return supabaseClientCache;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    supabaseClientCache = null;
    return null;
  }
  supabaseClientCache = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabaseClientCache;
}

async function readLocalStore(): Promise<SiteDataStore> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<SiteDataStore>;
    return {
      events: parsed.events ?? INITIAL_SEED_DATA.events,
      schedule: parsed.schedule ?? INITIAL_SEED_DATA.schedule,
      gallery: parsed.gallery ?? INITIAL_SEED_DATA.gallery,
      team: parsed.team ?? INITIAL_SEED_DATA.team,
      sponsors: parsed.sponsors ?? INITIAL_SEED_DATA.sponsors,
      contact: { ...INITIAL_SEED_DATA.contact, ...(parsed.contact ?? {}) },
      registrations: parsed.registrations ?? [],
      admins: parsed.admins ?? [],
    };
  } catch {
    const fresh = structuredClone(INITIAL_SEED_DATA);
    await writeLocalStore(fresh);
    return fresh;
  }
}

async function writeLocalStore(store: SiteDataStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tempPath, STORE_PATH);
}

// ---------- Mappers for Supabase snake_case <-> camelCase ----------
function mapEventFromDb(row: Record<string, unknown>): SymposiumEvent {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    tamilTitle: row.tamil_title ? String(row.tamil_title) : "",
    category: row.category as SymposiumEvent["category"],
    shortDescription: String(row.short_description),
    description: String(row.description),
    rules: Array.isArray(row.rules) ? row.rules.map(String) : [],
    teamSize: String(row.team_size),
    coordinatorName: String(row.coordinator_name),
    coordinatorPhone: String(row.coordinator_phone ?? ""),
    timing: String(row.timing),
    venue: String(row.venue),
    prizeInfo: String(row.prize_info ?? "[Prize Details TBD]"),
    posterUrl: row.poster_url ? String(row.poster_url) : "",
    isTeamEvent: Boolean(row.is_team_event),
    isPlaceholder: Boolean(row.is_placeholder),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapRegistrationFromDb(row: Record<string, unknown>): RegistrationRecord {
  return {
    id: String(row.id),
    registrationCode: String(row.registration_code),
    studentName: String(row.student_name),
    collegeName: String(row.college_name),
    department: String(row.department),
    yearOfStudy: String(row.year_of_study),
    email: String(row.email),
    mobile: String(row.mobile),
    eventId: String(row.event_id),
    eventTitle: String(row.event_title),
    participationType: row.participation_type === "team" ? "team" : "individual",
    teamName: String(row.team_name ?? ""),
    teamMembers: String(row.team_members ?? ""),
    createdAt: String(row.created_at),
  };
}

// ---------- Public Content Read ----------
export async function getPublicSiteData(): Promise<Omit<SiteDataStore, "registrations">> {
  const sb = getSupabase();
  if (sb) {
    const [eventsRes, scheduleRes, galleryRes, teamRes, sponsorsRes, settingsRes] =
      await Promise.all([
        sb.from("events").select("*").order("sort_order", { ascending: true }),
        sb.from("schedule_items").select("*").order("sort_order", { ascending: true }),
        sb.from("gallery_items").select("*").order("sort_order", { ascending: true }),
        sb.from("team_members").select("*").order("sort_order", { ascending: true }),
        sb.from("sponsors").select("*").order("sort_order", { ascending: true }),
        sb.from("site_settings").select("*").eq("key", "contact").maybeSingle(),
      ]);

    const events =
      eventsRes.data && eventsRes.data.length > 0
        ? eventsRes.data.map(mapEventFromDb)
        : INITIAL_SEED_DATA.events;

    const schedule: ScheduleItem[] =
      scheduleRes.data && scheduleRes.data.length > 0
        ? scheduleRes.data.map((r) => ({
            id: String(r.id),
            timeLabel: String(r.time_label),
            title: String(r.title),
            description: String(r.description ?? ""),
            venue: String(r.venue ?? ""),
            phase: String(r.phase ?? "General"),
            isPlaceholder: Boolean(r.is_placeholder),
            sortOrder: Number(r.sort_order ?? 0),
          }))
        : INITIAL_SEED_DATA.schedule;

    const gallery: GalleryItem[] =
      galleryRes.data && galleryRes.data.length > 0
        ? galleryRes.data.map((r) => ({
            id: String(r.id),
            title: String(r.title),
            caption: String(r.caption ?? ""),
            category: String(r.category ?? "Heritage"),
            imageUrl: String(r.image_url),
            isPlaceholder: Boolean(r.is_placeholder),
            sortOrder: Number(r.sort_order ?? 0),
          }))
        : INITIAL_SEED_DATA.gallery;

    const team: TeamMember[] =
      teamRes.data && teamRes.data.length > 0
        ? teamRes.data.map((r) => ({
            id: String(r.id),
            name: String(r.name),
            designation: String(r.designation),
            roleGroup: String(r.role_group),
            department: String(r.department ?? ""),
            contact: r.contact ? String(r.contact) : "",
            photoUrl: r.photo_url ? String(r.photo_url) : "",
            isPlaceholder: Boolean(r.is_placeholder),
            sortOrder: Number(r.sort_order ?? 0),
          }))
        : INITIAL_SEED_DATA.team;

    const sponsors: Sponsor[] =
      sponsorsRes.data && sponsorsRes.data.length > 0
        ? sponsorsRes.data.map((r) => ({
            id: String(r.id),
            name: String(r.name),
            tier: r.tier as Sponsor["tier"],
            logoUrl: r.logo_url ? String(r.logo_url) : "",
            websiteUrl: r.website_url ? String(r.website_url) : "",
            isPlaceholder: Boolean(r.is_placeholder),
            sortOrder: Number(r.sort_order ?? 0),
          }))
        : INITIAL_SEED_DATA.sponsors;

    const contact: ContactSettings = settingsRes.data?.value
      ? { ...INITIAL_SEED_DATA.contact, ...(settingsRes.data.value as Partial<ContactSettings>) }
      : INITIAL_SEED_DATA.contact;

    return { events, schedule, gallery, team, sponsors, contact };
  }

  const store = await readLocalStore();
  return {
    events: [...store.events].sort((a, b) => a.sortOrder - b.sortOrder),
    schedule: [...store.schedule].sort((a, b) => a.sortOrder - b.sortOrder),
    gallery: [...store.gallery].sort((a, b) => a.sortOrder - b.sortOrder),
    team: [...store.team].sort((a, b) => a.sortOrder - b.sortOrder),
    sponsors: [...store.sponsors].sort((a, b) => a.sortOrder - b.sortOrder),
    contact: store.contact,
  };
}

// ---------- Registrations ----------
export async function createRegistration(
  record: Omit<RegistrationRecord, "id" | "registrationCode" | "createdAt">
): Promise<RegistrationRecord> {
  const code = `AATH27-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const sb = getSupabase();

  if (sb) {
    // Check duplicate email + event in Supabase
    const { data: existing } = await sb
      .from("registrations")
      .select("id")
      .ilike("email", record.email)
      .eq("event_id", record.eventId)
      .limit(1);

    if (existing && existing.length > 0) {
      throw new Error("DUPLICATE_REGISTRATION");
    }

    const { data, error } = await sb
      .from("registrations")
      .insert({
        registration_code: code,
        student_name: record.studentName,
        college_name: record.collegeName,
        department: record.department,
        year_of_study: record.yearOfStudy,
        email: record.email.toLowerCase(),
        mobile: record.mobile,
        event_id: record.eventId,
        event_title: record.eventTitle,
        participation_type: record.participationType,
        team_name: record.teamName,
        team_members: record.teamMembers,
        created_at: createdAt,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return mapRegistrationFromDb(data);
  }

  const store = await readLocalStore();
  const duplicate = store.registrations.find(
    (r) =>
      r.email.toLowerCase() === record.email.toLowerCase() &&
      r.eventId === record.eventId
  );
  if (duplicate) {
    throw new Error("DUPLICATE_REGISTRATION");
  }

  const newRec: RegistrationRecord = {
    id: crypto.randomUUID(),
    registrationCode: code,
    ...record,
    email: record.email.toLowerCase(),
    createdAt,
  };
  store.registrations.unshift(newRec);
  await writeLocalStore(store);
  return newRec;
}

export async function listRegistrations(): Promise<RegistrationRecord[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRegistrationFromDb);
  }
  const store = await readLocalStore();
  return [...store.registrations].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function deleteRegistration(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("registrations").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.registrations = store.registrations.filter((r) => r.id !== id);
  await writeLocalStore(store);
}

// ---------- Events CRUD ----------
export async function upsertEvent(event: Omit<SymposiumEvent, "id" | "slug"> & { id?: string }): Promise<SymposiumEvent> {
  const id = event.id || `evt-${crypto.randomBytes(4).toString("hex")}`;
  const slug = event.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64) || id;

  const full: SymposiumEvent = { ...event, id, slug };
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("events")
      .upsert({
        id: full.id,
        slug: full.slug,
        title: full.title,
        tamil_title: full.tamilTitle ?? "",
        category: full.category,
        short_description: full.shortDescription,
        description: full.description,
        rules: full.rules,
        team_size: full.teamSize,
        coordinator_name: full.coordinatorName,
        coordinator_phone: full.coordinatorPhone,
        timing: full.timing,
        venue: full.venue,
        prize_info: full.prizeInfo,
        poster_url: full.posterUrl ?? "",
        is_team_event: full.isTeamEvent,
        is_placeholder: full.isPlaceholder,
        sort_order: full.sortOrder,
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEventFromDb(data);
  }

  const store = await readLocalStore();
  const idx = store.events.findIndex((e) => e.id === id);
  if (idx >= 0) store.events[idx] = full;
  else store.events.push(full);
  await writeLocalStore(store);
  return full;
}

export async function deleteEvent(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("events").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.events = store.events.filter((e) => e.id !== id);
  await writeLocalStore(store);
}

// ---------- Schedule CRUD ----------
export async function upsertScheduleItem(item: Omit<ScheduleItem, "id"> & { id?: string }): Promise<ScheduleItem> {
  const full: ScheduleItem = { ...item, id: item.id || `sch-${crypto.randomBytes(4).toString("hex")}` };
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("schedule_items").upsert({
      id: full.id,
      time_label: full.timeLabel,
      title: full.title,
      description: full.description,
      venue: full.venue,
      phase: full.phase,
      is_placeholder: full.isPlaceholder,
      sort_order: full.sortOrder,
    });
    if (error) throw new Error(error.message);
    return full;
  }
  const store = await readLocalStore();
  const idx = store.schedule.findIndex((s) => s.id === full.id);
  if (idx >= 0) store.schedule[idx] = full;
  else store.schedule.push(full);
  await writeLocalStore(store);
  return full;
}

export async function deleteScheduleItem(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("schedule_items").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.schedule = store.schedule.filter((s) => s.id !== id);
  await writeLocalStore(store);
}

// ---------- Gallery CRUD ----------
export async function upsertGalleryItem(item: Omit<GalleryItem, "id"> & { id?: string }): Promise<GalleryItem> {
  const full: GalleryItem = { ...item, id: item.id || `gal-${crypto.randomBytes(4).toString("hex")}` };
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("gallery_items").upsert({
      id: full.id,
      title: full.title,
      caption: full.caption,
      category: full.category,
      image_url: full.imageUrl,
      is_placeholder: full.isPlaceholder,
      sort_order: full.sortOrder,
    });
    if (error) throw new Error(error.message);
    return full;
  }
  const store = await readLocalStore();
  const idx = store.gallery.findIndex((g) => g.id === full.id);
  if (idx >= 0) store.gallery[idx] = full;
  else store.gallery.push(full);
  await writeLocalStore(store);
  return full;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("gallery_items").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.gallery = store.gallery.filter((g) => g.id !== id);
  await writeLocalStore(store);
}

// ---------- Team CRUD ----------
export async function upsertTeamMember(item: Omit<TeamMember, "id"> & { id?: string }): Promise<TeamMember> {
  const full: TeamMember = { ...item, id: item.id || `tm-${crypto.randomBytes(4).toString("hex")}` };
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("team_members").upsert({
      id: full.id,
      name: full.name,
      designation: full.designation,
      role_group: full.roleGroup,
      department: full.department,
      contact: full.contact ?? "",
      photo_url: full.photoUrl ?? "",
      is_placeholder: full.isPlaceholder,
      sort_order: full.sortOrder,
    });
    if (error) throw new Error(error.message);
    return full;
  }
  const store = await readLocalStore();
  const idx = store.team.findIndex((t) => t.id === full.id);
  if (idx >= 0) store.team[idx] = full;
  else store.team.push(full);
  await writeLocalStore(store);
  return full;
}

export async function deleteTeamMember(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("team_members").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.team = store.team.filter((t) => t.id !== id);
  await writeLocalStore(store);
}

// ---------- Sponsors CRUD ----------
export async function upsertSponsor(item: Omit<Sponsor, "id"> & { id?: string }): Promise<Sponsor> {
  const full: Sponsor = { ...item, id: item.id || `sp-${crypto.randomBytes(4).toString("hex")}` };
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("sponsors").upsert({
      id: full.id,
      name: full.name,
      tier: full.tier,
      logo_url: full.logoUrl ?? "",
      website_url: full.websiteUrl ?? "",
      is_placeholder: full.isPlaceholder,
      sort_order: full.sortOrder,
    });
    if (error) throw new Error(error.message);
    return full;
  }
  const store = await readLocalStore();
  const idx = store.sponsors.findIndex((s) => s.id === full.id);
  if (idx >= 0) store.sponsors[idx] = full;
  else store.sponsors.push(full);
  await writeLocalStore(store);
  return full;
}

export async function deleteSponsor(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("sponsors").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.sponsors = store.sponsors.filter((s) => s.id !== id);
  await writeLocalStore(store);
}

// ---------- Contact Settings ----------
export async function updateContactSettings(contact: ContactSettings): Promise<ContactSettings> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("site_settings").upsert({
      key: "contact",
      value: contact,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return contact;
  }
  const store = await readLocalStore();
  store.contact = contact;
  await writeLocalStore(store);
  return contact;
}

// ---------- Administrator Accounts (RBAC) ----------
export async function findAdminByEmailOrUsername(
  emailOrUsername: string
): Promise<AdminRecord | null> {
  const candidate = emailOrUsername.trim().toLowerCase();
  if (!candidate) return null;

  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("admins")
      .select("*")
      .eq("role", "ADMIN");
    if (error || !data) return null;
    const match = data.find((row) => {
      const email = String(row.email ?? "").trim().toLowerCase();
      return email === candidate || email.split("@")[0] === candidate;
    });
    if (!match) return null;
    return {
      id: String(match.id),
      email: String(match.email).trim().toLowerCase(),
      passwordHash: String(match.password_hash),
      role: "ADMIN",
      createdAt: String(match.created_at),
      updatedAt: String(match.updated_at),
    };
  }

  const store = await readLocalStore();
  const match = (store.admins ?? []).find((admin) => {
    const email = admin.email.trim().toLowerCase();
    return (
      admin.role === "ADMIN" &&
      (email === candidate || email.split("@")[0] === candidate)
    );
  });
  return match ?? null;
}

export async function hasDatabaseAdmins(): Promise<boolean> {
  const sb = getSupabase();
  if (sb) {
    const { count, error } = await sb
      .from("admins")
      .select("id", { count: "exact", head: true })
      .eq("role", "ADMIN");
    if (error) return false;
    return (count ?? 0) > 0;
  }
  const store = await readLocalStore();
  return (store.admins ?? []).some((a) => a.role === "ADMIN");
}
