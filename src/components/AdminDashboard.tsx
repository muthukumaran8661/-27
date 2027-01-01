"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Calendar,
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  ContactSettings,
  EventCategory,
  GalleryItem,
  RegistrationRecord,
  ScheduleItem,
  Sponsor,
  SponsorTier,
  SymposiumEvent,
  TeamMember,
} from "@/lib/types";

type AdminTab =
  | "overview"
  | "registrations"
  | "events"
  | "schedule"
  | "gallery"
  | "team"
  | "sponsors"
  | "contact";

export default function AdminDashboard({
  initialEmail,
  storageMode,
}: {
  initialAuthenticated: boolean;
  initialEmail: string | null;
  authConfigured: boolean;
  storageMode: "supabase" | "local-json";
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [events, setEvents] = useState<SymposiumEvent[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [contact, setContact] = useState<ContactSettings | null>(null);
  const [isRegOpen, setIsRegOpen] = useState<boolean>(true);
  const [regCloseDisplay, setRegCloseDisplay] = useState<string>(
    "January 31, 2027 – 06:00 PM IST"
  );

  // Filters & Student Detail Modal
  const [regSearch, setRegSearch] = useState("");
  const [regEventFilter, setRegEventFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationRecord | null>(null);

  // Edit drafts
  const [editingEvent, setEditingEvent] = useState<Partial<SymposiumEvent> | null>(
    null
  );
  const [editingRulesText, setEditingRulesText] = useState("");
  const [editingSchedule, setEditingSchedule] =
    useState<Partial<ScheduleItem> | null>(null);
  const [editingGallery, setEditingGallery] =
    useState<Partial<GalleryItem> | null>(null);
  const [editingTeam, setEditingTeam] = useState<Partial<TeamMember> | null>(null);
  const [editingSponsor, setEditingSponsor] = useState<Partial<Sponsor> | null>(
    null
  );

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [siteRes, regRes] = await Promise.all([
        fetch("/api/site", { cache: "no-store" }),
        fetch("/api/admin/registrations", { cache: "no-store" }),
      ]);
      if (regRes.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (siteRes.ok) {
        const s = await siteRes.json();
        setEvents(s.events ?? []);
        setSchedule(s.schedule ?? []);
        setGallery(s.gallery ?? []);
        setTeam(s.team ?? []);
        setSponsors(s.sponsors ?? []);
        setContact(s.contact ?? null);
        if (s.status) {
          setIsRegOpen(Boolean(s.status.isRegistrationOpen));
        }
        if (s.contact?.registrationCloseDisplay) {
          setRegCloseDisplay(s.contact.registrationCloseDisplay);
        }
      }
      if (regRes.ok) {
        const r = await regRes.json();
        setRegistrations(r.registrations ?? []);
      }
    } catch {
      showToast("err", "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const deleteItem = async (endpoint: string, id: string, label: string) => {
    if (!window.confirm(`Delete this ${label}? This action cannot be undone.`))
      return;
    const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    if (res.ok) {
      showToast("ok", `${label} deleted.`);
      loadAll();
    } else {
      showToast("err", `Could not delete ${label}.`);
    }
  };

  const saveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    const payload = {
      ...editingEvent,
      rules: editingRulesText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    };
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      showToast("err", data.error || "Failed to save event.");
      return;
    }
    showToast("ok", "Event saved.");
    setEditingEvent(null);
    loadAll();
  };

  const saveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchedule) return;
    const res = await fetch("/api/admin/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSchedule),
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      showToast("err", data.error || "Failed to save schedule item.");
      return;
    }
    showToast("ok", "Schedule updated.");
    setEditingSchedule(null);
    loadAll();
  };

  const handleGalleryFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/gallery/upload", {
        method: "POST",
        body: formData,
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Upload failed.");
        return;
      }
      setEditingGallery((prev) => ({
        ...(prev ?? { title: "", caption: "", category: "Events", isPlaceholder: false }),
        imageUrl: data.url,
      }));
      showToast("ok", "Image uploaded! Save the gallery entry to publish.");
    } catch {
      showToast("err", "Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const saveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGallery) return;
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingGallery),
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      showToast("err", data.error || "Failed to save gallery image.");
      return;
    }
    showToast("ok", "Gallery updated.");
    setEditingGallery(null);
    loadAll();
  };

  const saveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeam) return;
    const res = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingTeam),
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      showToast("err", data.error || "Failed to save team member.");
      return;
    }
    showToast("ok", "Team updated.");
    setEditingTeam(null);
    loadAll();
  };

  const saveSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSponsor) return;
    const res = await fetch("/api/admin/sponsors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSponsor),
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      showToast("err", data.error || "Failed to save sponsor.");
      return;
    }
    showToast("ok", "Sponsor updated.");
    setEditingSponsor(null);
    loadAll();
  };

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact) return;
    const res = await fetch("/api/admin/contact", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      showToast("err", data.error || "Failed to save website settings.");
      return;
    }
    showToast("ok", "Website settings saved.");
    loadAll();
  };

  const technicalCount = events.filter((e) => e.category === "technical").length;
  const nonTechnicalCount = events.filter(
    (e) => e.category === "non-technical"
  ).length;
  const recentRegistrations = registrations.slice(0, 5);

  const filteredRegistrations = registrations.filter((r) => {
    const matchesEvent = regEventFilter === "all" || r.eventId === regEventFilter;
    const q = regSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.studentName.toLowerCase().includes(q) ||
      r.collegeName.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.registrationCode.toLowerCase().includes(q) ||
      r.mobile.toLowerCase().includes(q);
    return matchesEvent && matchesSearch;
  });

  const tabs: {
    id: AdminTab;
    label: string;
    icon: typeof Users;
    count?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "registrations",
      label: "Registrations",
      icon: Users,
      count: registrations.length,
    },
    { id: "events", label: "Events", icon: Layers, count: events.length },
    { id: "schedule", label: "Schedule", icon: Calendar, count: schedule.length },
    { id: "gallery", label: "Gallery", icon: ImageIcon, count: gallery.length },
    { id: "team", label: "Team", icon: Users, count: team.length },
    { id: "sponsors", label: "Sponsors", icon: Award, count: sponsors.length },
    { id: "contact", label: "Settings", icon: Settings },
  ];

  const inputClass =
    "w-full px-3.5 py-2.5 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] focus:outline-none focus:border-[#D4AF37] rounded-[2px]";

  return (
    <div className="min-h-screen bg-[#100B08] text-[#F5E6C8]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/25 bg-[#100B08]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#4A1018]/40 rounded-[2px]"
              aria-label="Back to website"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-royal text-base sm:text-lg font-semibold text-[#F5E6C8]">
                AATHIRAI &apos;27 Admin Dashboard
              </h1>
              <p className="text-[11px] text-[#D4AF37]/80">
                {initialEmail} • Role: ADMIN • Storage:{" "}
                <span className="uppercase">{storageMode}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="royal-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="royal-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex gap-1 overflow-x-auto pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-xs font-royal tracking-[0.14em] uppercase border-b-2 whitespace-nowrap inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[#D4AF37] text-[#D4AF37]"
                    : "border-transparent text-[#F5E6C8]/65 hover:text-[#F5E6C8]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                {typeof tab.count === "number" ? (
                  <span className="text-[10px] px-1.5 py-0.5 bg-[#4A1018]/60 text-[#F5E6C8]/85 rounded-sm">
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast */}
      {toast ? (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 border text-xs font-medium shadow-xl rounded-[2px] ${
            toast.type === "ok"
              ? "bg-[#1a1510] border-[#D4AF37] text-[#F5E6C8]"
              : "bg-[#4A1018] border-red-400/60 text-white"
          }`}
        >
          {toast.text}
        </div>
      ) : null}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* ---------- OVERVIEW ---------- */}
        {activeTab === "overview" ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="royal-card p-5 rounded-[2px]">
                <p className="font-royal text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]">
                  Total Registrations
                </p>
                <p className="mt-2 font-royal text-3xl font-semibold text-[#F5E6C8]">
                  {registrations.length}
                </p>
              </div>
              <div className="royal-card p-5 rounded-[2px]">
                <p className="font-royal text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]">
                  Technical Events
                </p>
                <p className="mt-2 font-royal text-3xl font-semibold text-[#F5E6C8]">
                  {technicalCount}
                </p>
              </div>
              <div className="royal-card p-5 rounded-[2px]">
                <p className="font-royal text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]">
                  Non-Technical Events
                </p>
                <p className="mt-2 font-royal text-3xl font-semibold text-[#F5E6C8]">
                  {nonTechnicalCount}
                </p>
              </div>
              <div className="royal-card p-5 rounded-[2px]">
                <p className="font-royal text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]">
                  Upcoming Events
                </p>
                <p className="mt-2 font-royal text-3xl font-semibold text-[#F5E6C8]">
                  {events.length}
                </p>
              </div>
              <div className="royal-card p-5 rounded-[2px]">
                <p className="font-royal text-[10px] tracking-[0.2em] uppercase text-[#D4AF37]">
                  Registration Status
                </p>
                <p
                  className={`mt-2 inline-flex items-center gap-1.5 font-royal text-lg font-semibold ${
                    isRegOpen ? "text-[#D4AF37]" : "text-red-300"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {isRegOpen ? "OPEN" : "CLOSED"}
                </p>
                <p className="mt-1 text-[10px] text-[#F5E6C8]/55 truncate">
                  {regCloseDisplay}
                </p>
              </div>
            </div>

            <div className="royal-card rounded-[2px] overflow-hidden">
              <div className="p-5 border-b border-[#D4AF37]/20 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-royal text-base font-semibold text-[#F5E6C8]">
                    Recent Registrations
                  </h2>
                  <p className="text-xs text-[#F5E6C8]/60">
                    Live data directly from your symposium database
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("registrations")}
                  className="royal-btn-secondary px-4 py-2 text-xs rounded-[2px] cursor-pointer"
                >
                  View All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[640px]">
                  <thead className="border-b border-[#D4AF37]/20 bg-[#1a110d] font-royal tracking-[0.14em] uppercase text-[#D4AF37]">
                    <tr>
                      <th className="p-3.5">Code</th>
                      <th className="p-3.5">Student</th>
                      <th className="p-3.5">College</th>
                      <th className="p-3.5">Event</th>
                      <th className="p-3.5">Format</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4AF37]/10">
                    {recentRegistrations.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="p-8 text-center text-[#F5E6C8]/60"
                        >
                          No registrations submitted yet. New student sign-ups
                          will appear here automatically.
                        </td>
                      </tr>
                    ) : (
                      recentRegistrations.map((r) => (
                        <tr
                          key={r.id}
                          onClick={() => setSelectedStudent(r)}
                          className="hover:bg-[#1a110d]/70 cursor-pointer"
                        >
                          <td className="p-3.5 font-mono text-[#D4AF37]">
                            {r.registrationCode}
                          </td>
                          <td className="p-3.5 font-medium text-[#F5E6C8]">
                            {r.studentName}
                          </td>
                          <td className="p-3.5 text-[#F5E6C8]/75">
                            {r.collegeName}
                          </td>
                          <td className="p-3.5 text-[#F5E6C8]/85">
                            {r.eventTitle}
                          </td>
                          <td className="p-3.5 capitalize text-[#F5E6C8]/75">
                            {r.participationType}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {/* ---------- REGISTRATIONS ---------- */}
        {activeTab === "registrations" ? (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 flex-1">
                <div className="relative flex-1 max-w-sm">
                  <Search className="h-4 w-4 text-[#D4AF37]/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder="Search name, college, email, code..."
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <select
                  value={regEventFilter}
                  onChange={(e) => setRegEventFilter(e.target.value)}
                  className={`${inputClass} sm:w-60`}
                >
                  <option value="all">All Events</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
              <a
                href="/api/admin/registrations/export"
                className="royal-btn-primary px-5 py-2.5 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center justify-center gap-2 rounded-[2px]"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </a>
            </div>

            <div className="royal-card overflow-x-auto rounded-[2px]">
              <table className="w-full text-left text-xs min-w-[780px]">
                <thead className="border-b border-[#D4AF37]/25 bg-[#1a110d] font-royal tracking-[0.14em] uppercase text-[#D4AF37]">
                  <tr>
                    <th className="p-3.5">Code</th>
                    <th className="p-3.5">Student</th>
                    <th className="p-3.5">College &amp; Dept</th>
                    <th className="p-3.5">Event</th>
                    <th className="p-3.5">Contact</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4AF37]/10">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-10 text-center text-[#F5E6C8]/60"
                      >
                        No registration records match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((r) => (
                      <tr key={r.id} className="hover:bg-[#1a110d]/60">
                        <td className="p-3.5 font-mono text-[#D4AF37]">
                          {r.registrationCode}
                        </td>
                        <td className="p-3.5 font-medium text-[#F5E6C8]">
                          {r.studentName}
                          <div className="text-[11px] text-[#F5E6C8]/55">
                            {r.yearOfStudy}
                          </div>
                        </td>
                        <td className="p-3.5 text-[#F5E6C8]/80">
                          {r.collegeName}
                          <div className="text-[11px] text-[#F5E6C8]/55">
                            {r.department}
                          </div>
                        </td>
                        <td className="p-3.5 text-[#F5E6C8]/85">
                          {r.eventTitle}
                        </td>
                        <td className="p-3.5 text-[#F5E6C8]/75">
                          <div>{r.email}</div>
                          <div>{r.mobile}</div>
                        </td>
                        <td className="p-3.5 capitalize text-[#F5E6C8]/80">
                          {r.participationType}
                          {r.teamName ? (
                            <div className="text-[11px] text-[#D4AF37]/80">
                              {r.teamName}
                            </div>
                          ) : null}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(r)}
                            className="p-1.5 text-[#D4AF37]/85 hover:text-[#D4AF37] mr-1 cursor-pointer"
                            aria-label="View student details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              deleteItem(
                                "/api/admin/registrations",
                                r.id,
                                "registration"
                              )
                            }
                            className="p-1.5 text-red-300/80 hover:text-red-300 cursor-pointer"
                            aria-label="Delete registration"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* ---------- EVENTS ---------- */}
        {activeTab === "events" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-royal text-lg text-[#F5E6C8]">
                Manage Events
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingEvent({
                    title: "",
                    tamilTitle: "",
                    category: "technical",
                    shortDescription: "",
                    description: "",
                    teamSize: "1–3 Members",
                    coordinatorName: "",
                    coordinatorPhone: "",
                    timing: "[Timing TBD]",
                    venue: "[Venue TBD]",
                    prizeInfo: "[Prize Details TBD]",
                    posterUrl: "/images/chola-pillars.jpg",
                    isTeamEvent: false,
                    isPlaceholder: false,
                    sortOrder: events.length + 1,
                  });
                  setEditingRulesText("");
                }}
                className="royal-btn-primary px-4 py-2 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Event
              </button>
            </div>

            {editingEvent ? (
              <form
                onSubmit={saveEvent}
                className="royal-card p-6 rounded-[2px] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Event Title *"
                    value={editingEvent.title ?? ""}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, title: e.target.value })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Tamil Title (optional)"
                    value={editingEvent.tamilTitle ?? ""}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        tamilTitle: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <select
                    value={editingEvent.category ?? "technical"}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        category: e.target.value as EventCategory,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="technical">Technical Event</option>
                    <option value="non-technical">Non-Technical Event</option>
                    <option value="workshop">Workshop</option>
                    <option value="special">Special Event</option>
                  </select>
                  <input
                    required
                    placeholder="Team Size *"
                    value={editingEvent.teamSize ?? ""}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        teamSize: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Coordinator Name *"
                    value={editingEvent.coordinatorName ?? ""}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        coordinatorName: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Coordinator Phone"
                    value={editingEvent.coordinatorPhone ?? ""}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        coordinatorPhone: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Timing *"
                    value={editingEvent.timing ?? ""}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        timing: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Venue *"
                    value={editingEvent.venue ?? ""}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, venue: e.target.value })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Poster Image URL"
                    value={editingEvent.posterUrl ?? ""}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        posterUrl: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <input
                  required
                  placeholder="Short Description *"
                  value={editingEvent.shortDescription ?? ""}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      shortDescription: e.target.value,
                    })
                  }
                  className={inputClass}
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Full Description *"
                  value={editingEvent.description ?? ""}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      description: e.target.value,
                    })
                  }
                  className={inputClass}
                />
                <textarea
                  rows={3}
                  placeholder="Rules (one per line)"
                  value={editingRulesText}
                  onChange={(e) => setEditingRulesText(e.target.value)}
                  className={inputClass}
                />
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editingEvent.isTeamEvent)}
                      onChange={(e) =>
                        setEditingEvent({
                          ...editingEvent,
                          isTeamEvent: e.target.checked,
                        })
                      }
                    />
                    Team event by default
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editingEvent.isPlaceholder)}
                      onChange={(e) =>
                        setEditingEvent({
                          ...editingEvent,
                          isPlaceholder: e.target.checked,
                        })
                      }
                    />
                    Mark as editable placeholder
                  </label>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="royal-btn-primary px-6 py-2.5 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Event
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingEvent(null)}
                    className="royal-btn-secondary px-5 py-2.5 text-xs rounded-[2px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="royal-card p-5 rounded-[2px] flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-[10px] font-royal tracking-[0.2em] uppercase text-[#D4AF37]">
                      {ev.category}
                    </p>
                    <h3 className="font-royal text-base font-semibold text-[#F5E6C8]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#F5E6C8]/65 mt-1">
                      {ev.timing} • {ev.venue}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEvent(ev);
                        setEditingRulesText((ev.rules ?? []).join("\n"));
                      }}
                      className="royal-btn-secondary px-3 py-1.5 text-xs rounded-[2px] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteItem("/api/admin/events", ev.id, "event")
                      }
                      className="p-1.5 text-red-300/80 hover:text-red-300 cursor-pointer"
                      aria-label="Delete event"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ---------- SCHEDULE ---------- */}
        {activeTab === "schedule" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-royal text-lg text-[#F5E6C8]">
                Manage Schedule
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingSchedule({
                    timeLabel: "",
                    title: "",
                    description: "",
                    venue: "",
                    phase: "General",
                    isPlaceholder: false,
                    sortOrder: schedule.length + 1,
                  })
                }
                className="royal-btn-primary px-4 py-2 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Slot
              </button>
            </div>

            {editingSchedule ? (
              <form
                onSubmit={saveSchedule}
                className="royal-card p-6 rounded-[2px] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input
                    required
                    placeholder="Time Label (e.g. 09:30 AM)"
                    value={editingSchedule.timeLabel ?? ""}
                    onChange={(e) =>
                      setEditingSchedule({
                        ...editingSchedule,
                        timeLabel: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Title *"
                    value={editingSchedule.title ?? ""}
                    onChange={(e) =>
                      setEditingSchedule({
                        ...editingSchedule,
                        title: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Venue"
                    value={editingSchedule.venue ?? ""}
                    onChange={(e) =>
                      setEditingSchedule({
                        ...editingSchedule,
                        venue: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Phase"
                    value={editingSchedule.phase ?? ""}
                    onChange={(e) =>
                      setEditingSchedule({
                        ...editingSchedule,
                        phase: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={editingSchedule.description ?? ""}
                  onChange={(e) =>
                    setEditingSchedule({
                      ...editingSchedule,
                      description: e.target.value,
                    })
                  }
                  className={inputClass}
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="royal-btn-primary px-6 py-2.5 text-xs font-royal font-semibold tracking-[0.16em] uppercase rounded-[2px] cursor-pointer"
                  >
                    Save Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSchedule(null)}
                    className="royal-btn-secondary px-5 py-2.5 text-xs rounded-[2px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="space-y-3">
              {schedule.map((item) => (
                <div
                  key={item.id}
                  className="royal-card p-4 rounded-[2px] flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-[11px] font-royal tracking-[0.14em] text-[#D4AF37]">
                      {item.timeLabel} • {item.phase}
                    </p>
                    <h3 className="text-sm font-semibold text-[#F5E6C8]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#F5E6C8]/65">{item.venue}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingSchedule(item)}
                      className="royal-btn-secondary px-3 py-1.5 text-xs rounded-[2px] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteItem(
                          "/api/admin/schedule",
                          item.id,
                          "schedule item"
                        )
                      }
                      className="p-1.5 text-red-300/80 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ---------- GALLERY ---------- */}
        {activeTab === "gallery" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-royal text-lg text-[#F5E6C8]">
                Manage Gallery
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingGallery({
                    title: "",
                    caption: "",
                    category: "Events",
                    imageUrl: "",
                    isPlaceholder: false,
                    sortOrder: gallery.length + 1,
                  })
                }
                className="royal-btn-primary px-4 py-2 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add / Upload Image
              </button>
            </div>

            {editingGallery ? (
              <form
                onSubmit={saveGallery}
                className="royal-card p-6 rounded-[2px] space-y-4"
              >
                <div className="flex flex-wrap items-center gap-3 pb-2 border-b border-[#D4AF37]/15">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleGalleryFileUpload(f);
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="royal-btn-secondary px-4 py-2 text-xs inline-flex items-center gap-2 rounded-[2px] cursor-pointer disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                    )}
                    {uploading ? "Uploading..." : "Upload JPG / PNG / WEBP"}
                  </button>
                  <span className="text-[11px] text-[#F5E6C8]/55">
                    Max 5 MB — or paste an image URL below
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Image Title *"
                    value={editingGallery.title ?? ""}
                    onChange={(e) =>
                      setEditingGallery({
                        ...editingGallery,
                        title: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Category *"
                    value={editingGallery.category ?? ""}
                    onChange={(e) =>
                      setEditingGallery({
                        ...editingGallery,
                        category: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Image URL *"
                    value={editingGallery.imageUrl ?? ""}
                    onChange={(e) =>
                      setEditingGallery({
                        ...editingGallery,
                        imageUrl: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Caption"
                  value={editingGallery.caption ?? ""}
                  onChange={(e) =>
                    setEditingGallery({
                      ...editingGallery,
                      caption: e.target.value,
                    })
                  }
                  className={inputClass}
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="royal-btn-primary px-6 py-2.5 text-xs font-royal font-semibold tracking-[0.16em] uppercase rounded-[2px] cursor-pointer"
                  >
                    Save Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGallery(null)}
                    className="royal-btn-secondary px-5 py-2.5 text-xs rounded-[2px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="royal-card rounded-[2px] overflow-hidden"
                >
                  <img
                    src={g.imageUrl}
                    alt={g.title}
                    className="h-40 w-full object-cover"
                  />
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#D4AF37] uppercase tracking-[0.16em]">
                        {g.category}
                      </p>
                      <p className="text-sm font-medium text-[#F5E6C8] truncate">
                        {g.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingGallery(g)}
                        className="royal-btn-secondary px-2.5 py-1 text-xs rounded-[2px] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          deleteItem("/api/admin/gallery", g.id, "gallery image")
                        }
                        className="p-1.5 text-red-300/80 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ---------- TEAM ---------- */}
        {activeTab === "team" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-royal text-lg text-[#F5E6C8]">
                Manage Team (The Royal Council)
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingTeam({
                    name: "",
                    designation: "",
                    roleGroup: "Organizing Committee",
                    department: "",
                    contact: "",
                    photoUrl: "",
                    isPlaceholder: false,
                    sortOrder: team.length + 1,
                  })
                }
                className="royal-btn-primary px-4 py-2 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Member
              </button>
            </div>

            {editingTeam ? (
              <form
                onSubmit={saveTeam}
                className="royal-card p-6 rounded-[2px] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Full Name *"
                    value={editingTeam.name ?? ""}
                    onChange={(e) =>
                      setEditingTeam({ ...editingTeam, name: e.target.value })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Designation *"
                    value={editingTeam.designation ?? ""}
                    onChange={(e) =>
                      setEditingTeam({
                        ...editingTeam,
                        designation: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    required
                    placeholder="Role Group (e.g. Patronage)"
                    value={editingTeam.roleGroup ?? ""}
                    onChange={(e) =>
                      setEditingTeam({
                        ...editingTeam,
                        roleGroup: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Department"
                    value={editingTeam.department ?? ""}
                    onChange={(e) =>
                      setEditingTeam({
                        ...editingTeam,
                        department: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Contact (optional)"
                    value={editingTeam.contact ?? ""}
                    onChange={(e) =>
                      setEditingTeam({
                        ...editingTeam,
                        contact: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Photo URL (optional)"
                    value={editingTeam.photoUrl ?? ""}
                    onChange={(e) =>
                      setEditingTeam({
                        ...editingTeam,
                        photoUrl: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="royal-btn-primary px-6 py-2.5 text-xs font-royal font-semibold tracking-[0.16em] uppercase rounded-[2px] cursor-pointer"
                  >
                    Save Member
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTeam(null)}
                    className="royal-btn-secondary px-5 py-2.5 text-xs rounded-[2px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {team.map((m) => (
                <div
                  key={m.id}
                  className="royal-card p-4 rounded-[2px] flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-[10px] text-[#D4AF37] uppercase tracking-[0.18em]">
                      {m.designation} • {m.roleGroup}
                    </p>
                    <p className="text-sm font-medium text-[#F5E6C8]">
                      {m.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTeam(m)}
                      className="royal-btn-secondary px-3 py-1.5 text-xs rounded-[2px] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteItem("/api/admin/team", m.id, "team member")
                      }
                      className="p-1.5 text-red-300/80 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ---------- SPONSORS ---------- */}
        {activeTab === "sponsors" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-royal text-lg text-[#F5E6C8]">
                Manage Sponsors &amp; Partners
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingSponsor({
                    name: "",
                    tier: "gold",
                    logoUrl: "",
                    websiteUrl: "",
                    isPlaceholder: false,
                    sortOrder: sponsors.length + 1,
                  })
                }
                className="royal-btn-primary px-4 py-2 text-xs font-royal font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 rounded-[2px] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Sponsor
              </button>
            </div>

            {editingSponsor ? (
              <form
                onSubmit={saveSponsor}
                className="royal-card p-6 rounded-[2px] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input
                    required
                    placeholder="Sponsor / Partner Name *"
                    value={editingSponsor.name ?? ""}
                    onChange={(e) =>
                      setEditingSponsor({
                        ...editingSponsor,
                        name: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <select
                    value={editingSponsor.tier ?? "gold"}
                    onChange={(e) =>
                      setEditingSponsor({
                        ...editingSponsor,
                        tier: e.target.value as SponsorTier,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="title">Title Sponsor</option>
                    <option value="gold">Gold Sponsor</option>
                    <option value="silver">Silver Sponsor</option>
                    <option value="event-partner">Event Partner</option>
                    <option value="media-partner">Media Partner</option>
                  </select>
                  <input
                    placeholder="Logo URL (optional)"
                    value={editingSponsor.logoUrl ?? ""}
                    onChange={(e) =>
                      setEditingSponsor({
                        ...editingSponsor,
                        logoUrl: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="Website URL (optional)"
                    value={editingSponsor.websiteUrl ?? ""}
                    onChange={(e) =>
                      setEditingSponsor({
                        ...editingSponsor,
                        websiteUrl: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="royal-btn-primary px-6 py-2.5 text-xs font-royal font-semibold tracking-[0.16em] uppercase rounded-[2px] cursor-pointer"
                  >
                    Save Sponsor
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSponsor(null)}
                    className="royal-btn-secondary px-5 py-2.5 text-xs rounded-[2px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sponsors.map((sp) => (
                <div
                  key={sp.id}
                  className="royal-card p-4 rounded-[2px] flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-[10px] text-[#D4AF37] uppercase tracking-[0.18em]">
                      {sp.tier}
                    </p>
                    <p className="text-sm font-medium text-[#F5E6C8]">
                      {sp.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingSponsor(sp)}
                      className="royal-btn-secondary px-3 py-1.5 text-xs rounded-[2px] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteItem("/api/admin/sponsors", sp.id, "sponsor")
                      }
                      className="p-1.5 text-red-300/80 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ---------- WEBSITE SETTINGS ---------- */}
        {activeTab === "contact" && contact ? (
          <form
            onSubmit={saveContact}
            className="royal-card p-6 sm:p-8 rounded-[2px] space-y-5 max-w-3xl"
          >
            <h2 className="font-royal text-lg text-[#F5E6C8]">
              Website Settings &amp; Contact Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  College Name
                </span>
                <input
                  value={contact.collegeName}
                  onChange={(e) =>
                    setContact({ ...contact, collegeName: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Symposium Email
                </span>
                <input
                  value={contact.email}
                  onChange={(e) =>
                    setContact({ ...contact, email: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  College Address
                </span>
                <input
                  value={contact.collegeAddress}
                  onChange={(e) =>
                    setContact({ ...contact, collegeAddress: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Registration Deadline Display
                </span>
                <input
                  value={contact.registrationCloseDisplay}
                  onChange={(e) =>
                    setContact({
                      ...contact,
                      registrationCloseDisplay: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Registration Deadline ISO (Asia/Kolkata)
                </span>
                <input
                  value={contact.registrationCloseIso ?? ""}
                  onChange={(e) =>
                    setContact({
                      ...contact,
                      registrationCloseIso: e.target.value,
                    })
                  }
                  placeholder="2027-01-31T18:00:00+05:30"
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Primary Phone
                </span>
                <input
                  value={contact.phonePrimary}
                  onChange={(e) =>
                    setContact({ ...contact, phonePrimary: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Secondary Phone
                </span>
                <input
                  value={contact.phoneSecondary}
                  onChange={(e) =>
                    setContact({ ...contact, phoneSecondary: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Google Maps Link
                </span>
                <input
                  value={contact.mapsUrl}
                  onChange={(e) =>
                    setContact({ ...contact, mapsUrl: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Google Maps Embed URL
                </span>
                <input
                  value={contact.mapsEmbedUrl}
                  onChange={(e) =>
                    setContact({ ...contact, mapsEmbedUrl: e.target.value })
                  }
                  placeholder="https://www.google.com/maps/embed?..."
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Instagram URL
                </span>
                <input
                  value={contact.instagramUrl}
                  onChange={(e) =>
                    setContact({ ...contact, instagramUrl: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  LinkedIn URL
                </span>
                <input
                  value={contact.linkedinUrl}
                  onChange={(e) =>
                    setContact({ ...contact, linkedinUrl: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  WhatsApp URL
                </span>
                <input
                  value={contact.whatsappUrl}
                  onChange={(e) =>
                    setContact({ ...contact, whatsappUrl: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#D4AF37] block mb-1">
                  Venue Note
                </span>
                <input
                  value={contact.venueNote}
                  onChange={(e) =>
                    setContact({ ...contact, venueNote: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
            </div>
            <button
              type="submit"
              className="royal-btn-primary px-7 py-3 text-xs font-royal font-semibold tracking-[0.2em] uppercase inline-flex items-center gap-2 rounded-[2px] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Website Settings
            </button>
          </form>
        ) : null}
      </main>

      {/* Student Details Modal */}
      {selectedStudent ? (
        <div
          onClick={() => setSelectedStudent(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg bg-[#140e0b] border border-[#D4AF37]/45 p-6 sm:p-8 rounded-[2px] relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setSelectedStudent(null)}
              className="absolute top-4 right-4 text-[#D4AF37]/80 hover:text-[#D4AF37] cursor-pointer"
              aria-label="Close student details"
            >
              <X className="h-4 w-4" />
            </button>
            <div>
              <p className="font-mono text-xs text-[#D4AF37]">
                {selectedStudent.registrationCode}
              </p>
              <h3 className="font-royal text-xl font-semibold text-[#F5E6C8] mt-1">
                {selectedStudent.studentName}
              </h3>
            </div>
            <div className="space-y-2.5 text-sm border-t border-[#D4AF37]/20 pt-4">
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/60">College</span>
                <span className="text-right text-[#F5E6C8]">
                  {selectedStudent.collegeName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/60">Department / Year</span>
                <span className="text-right text-[#F5E6C8]">
                  {selectedStudent.department} ({selectedStudent.yearOfStudy})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/60">Email</span>
                <span className="text-right text-[#F5E6C8] break-all">
                  {selectedStudent.email}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/60">Mobile</span>
                <span className="text-right text-[#F5E6C8]">
                  {selectedStudent.mobile}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/60">Event</span>
                <span className="text-right text-[#D4AF37]">
                  {selectedStudent.eventTitle}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/60">Participation</span>
                <span className="text-right capitalize text-[#F5E6C8]">
                  {selectedStudent.participationType}
                </span>
              </div>
              {selectedStudent.teamName ? (
                <div className="flex justify-between gap-4">
                  <span className="text-[#F5E6C8]/60">Team Name</span>
                  <span className="text-right text-[#F5E6C8]">
                    {selectedStudent.teamName}
                  </span>
                </div>
              ) : null}
              {selectedStudent.teamMembers ? (
                <div className="flex justify-between gap-4">
                  <span className="text-[#F5E6C8]/60">Team Members</span>
                  <span className="text-right text-[#F5E6C8]">
                    {selectedStudent.teamMembers}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between gap-4 text-xs pt-2 border-t border-[#D4AF37]/15">
                <span className="text-[#F5E6C8]/55">Registered At</span>
                <span className="text-right text-[#F5E6C8]/75">
                  {new Date(selectedStudent.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStudent(null)}
              className="w-full royal-btn-secondary py-2.5 text-xs font-royal tracking-[0.2em] uppercase rounded-[2px] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
