import { z } from "zod";

export type EventCategory = "technical" | "non-technical" | "workshop" | "special";

export interface SymposiumEvent {
  id: string;
  slug: string;
  title: string;
  tamilTitle?: string;
  category: EventCategory;
  shortDescription: string;
  description: string;
  rules: string[];
  teamSize: string;
  coordinatorName: string;
  coordinatorPhone: string;
  timing: string;
  venue: string;
  prizeInfo: string;
  posterUrl?: string;
  isTeamEvent: boolean;
  isPlaceholder: boolean;
  sortOrder: number;
}

export interface ScheduleItem {
  id: string;
  timeLabel: string;
  title: string;
  description: string;
  venue: string;
  phase: string;
  isPlaceholder: boolean;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  isPlaceholder: boolean;
  sortOrder: number;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  roleGroup: string;
  department: string;
  contact?: string;
  photoUrl?: string;
  isPlaceholder: boolean;
  sortOrder: number;
}

export type SponsorTier = "title" | "gold" | "silver" | "event-partner" | "media-partner";

export interface Sponsor {
  id: string;
  name: string;
  tier: SponsorTier;
  logoUrl?: string;
  websiteUrl?: string;
  isPlaceholder: boolean;
  sortOrder: number;
}

export interface ContactSettings {
  collegeName: string;
  collegeAddress: string;
  email: string;
  phonePrimary: string;
  phoneSecondary: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  whatsappUrl: string;
  eventDateDisplay: string;
  registrationCloseDisplay: string;
  registrationCloseIso?: string;
  venueNote: string;
}

export interface RegistrationRecord {
  id: string;
  registrationCode: string;
  studentName: string;
  collegeName: string;
  department: string;
  yearOfStudy: string;
  email: string;
  mobile: string;
  eventId: string;
  eventTitle: string;
  participationType: "individual" | "team";
  teamName: string;
  teamMembers: string;
  createdAt: string;
}

export interface AdminRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: "ADMIN";
  createdAt: string;
  updatedAt: string;
}

export interface SiteDataStore {
  events: SymposiumEvent[];
  schedule: ScheduleItem[];
  gallery: GalleryItem[];
  team: TeamMember[];
  sponsors: Sponsor[];
  contact: ContactSettings;
  registrations: RegistrationRecord[];
  admins?: AdminRecord[];
}

export const registrationInputSchema = z.object({
  studentName: z.string().trim().min(2, "Please enter your full name.").max(120),
  collegeName: z.string().trim().min(2, "Please enter your college name.").max(180),
  department: z.string().trim().min(2, "Please enter your department.").max(120),
  yearOfStudy: z.enum(["I Year", "II Year", "III Year", "IV Year", "PG / Other"]),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  mobile: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{10,15}$/, "Please enter a valid 10-digit mobile number."),
  eventId: z.string().trim().min(1, "Please select an event."),
  participationType: z.enum(["individual", "team"]).default("individual"),
  teamName: z.string().trim().max(100).optional().default(""),
  teamMembers: z.string().trim().max(400).optional().default(""),
});

export type RegistrationInput = z.infer<typeof registrationInputSchema>;

export const eventInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  title: z.string().trim().min(2).max(120),
  tamilTitle: z.string().trim().max(120).optional().default(""),
  category: z.enum(["technical", "non-technical", "workshop", "special"]),
  shortDescription: z.string().trim().min(4).max(240),
  description: z.string().trim().min(4).max(2000),
  rules: z.array(z.string().trim().min(1)).default([]),
  teamSize: z.string().trim().min(1).max(80),
  coordinatorName: z.string().trim().min(1).max(120),
  coordinatorPhone: z.string().trim().max(40).default(""),
  timing: z.string().trim().min(1).max(100),
  venue: z.string().trim().min(1).max(120),
  prizeInfo: z.string().trim().max(160).default("[Prize Details TBD]"),
  posterUrl: z.string().trim().max(500).optional().default(""),
  isTeamEvent: z.boolean().default(false),
  isPlaceholder: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const scheduleInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  timeLabel: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(400).default(""),
  venue: z.string().trim().max(120).default("[Venue TBD]"),
  phase: z.string().trim().max(60).default("General"),
  isPlaceholder: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const galleryInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  title: z.string().trim().min(2).max(120),
  caption: z.string().trim().max(300).default(""),
  category: z.string().trim().min(2).max(60),
  imageUrl: z.string().trim().min(1).max(600),
  isPlaceholder: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const teamInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(2).max(120),
  designation: z.string().trim().min(2).max(120),
  roleGroup: z.string().trim().min(2).max(80),
  department: z.string().trim().max(120).default(""),
  contact: z.string().trim().max(120).optional().default(""),
  photoUrl: z.string().trim().max(600).optional().default(""),
  isPlaceholder: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const sponsorInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z.string().trim().min(2).max(120),
  tier: z.enum(["title", "gold", "silver", "event-partner", "media-partner"]),
  logoUrl: z.string().trim().max(600).optional().default(""),
  websiteUrl: z.string().trim().max(500).optional().default(""),
  isPlaceholder: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const contactSettingsSchema = z.object({
  collegeName: z.string().trim().min(2).max(200),
  collegeAddress: z.string().trim().min(2).max(400),
  email: z.string().trim().min(3).max(160),
  phonePrimary: z.string().trim().max(40),
  phoneSecondary: z.string().trim().max(40),
  mapsUrl: z.string().trim().max(500),
  mapsEmbedUrl: z.string().trim().max(800),
  instagramUrl: z.string().trim().max(400),
  linkedinUrl: z.string().trim().max(400),
  whatsappUrl: z.string().trim().max(400),
  eventDateDisplay: z.string().trim().max(100),
  registrationCloseDisplay: z.string().trim().max(120),
  registrationCloseIso: z.string().trim().max(60).optional().default(""),
  venueNote: z.string().trim().max(240),
});
