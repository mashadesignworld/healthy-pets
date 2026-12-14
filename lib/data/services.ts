import { createPublicClient } from "@/lib/supabase/public";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import type { GroomingService, Trainer, TrainingProgramme } from "@/types/database";

export type ServiceCardData = {
  id: string;
  name: string;
  description?: string | null;
  inclusions: string[];
  price: number | null;
  priceNote?: string | null;
  meta: string[];                // e.g. ["60 min"], ["6 weeks", "12 sessions", "All levels"]
  imageUrl?: string;
  available: boolean;
  detailsPending?: boolean;      // true for the name-only fallback entries
};

const minutes = (m: number | null) => (m ? [`${m} min`] : []);
const levelLabel: Record<string, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", all: "All levels" };

export async function getGroomingServices(): Promise<ServiceCardData[]> {
  const { data, error } = await createPublicClient().from("grooming_services").select("*").eq("is_published", true).order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as GroomingService[]).map((s) => ({
    id: s.id, name: s.name, description: s.description, inclusions: s.inclusions ?? [],
    price: s.price_kes === null ? null : Number(s.price_kes), priceNote: s.price_note, meta: minutes(s.duration_minutes),
    imageUrl: publicImageUrl(BUCKETS.site, s.image_path), available: s.is_available,
  }));
}

export type ProgrammeCardData = ServiceCardData & { trainerName?: string };

export async function getTrainingProgrammes(): Promise<ProgrammeCardData[]> {
  const { data, error } = await createPublicClient()
    .from("training_programmes").select("*, trainers(name)").eq("is_published", true).order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as (TrainingProgramme & { trainers: { name: string } | null })[]).map((p) => ({
    id: p.id, name: p.name, description: p.description, inclusions: p.benefits ?? [],
    price: p.price_kes === null ? null : Number(p.price_kes), priceNote: p.price_note,
    meta: [
      ...(p.duration_weeks ? [`${p.duration_weeks} ${p.duration_weeks === 1 ? "week" : "weeks"}`] : []),
      ...(p.sessions_count ? [`${p.sessions_count} ${p.sessions_count === 1 ? "session" : "sessions"}`] : []),
      ...(p.level ? [levelLabel[p.level]] : []),
    ],
    imageUrl: publicImageUrl(BUCKETS.site, p.image_path), available: p.is_available, trainerName: p.trainers?.name,
  }));
}

export type TrainerCardData = { id: string; name: string; roleTitle: string | null; bio: string | null; specialties: string[]; photoUrl?: string };

export async function getTrainers(): Promise<TrainerCardData[]> {
  const { data, error } = await createPublicClient().from("trainers").select("*").eq("is_active", true).order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as Trainer[]).map((t) => ({
    id: t.id, name: t.name, roleTitle: t.role_title, bio: t.bio, specialties: t.specialties ?? [], photoUrl: publicImageUrl(BUCKETS.team, t.photo_path),
  }));
}

/** Shown until real packages are published: names only, no invented prices or inclusions. */
export const GROOMING_FALLBACK = ["Basic Bath & Brush", "Full Grooming", "Puppy Grooming", "Nail Trimming", "Ear Cleaning", "Coat Maintenance"];
export const TRAINING_FALLBACK = ["Puppy Foundation Training", "Basic Obedience", "Behaviour Training", "Leash Training", "Advanced Obedience"];

export const fallbackCards = (names: string[]): ServiceCardData[] =>
  names.map((name) => ({ id: name, name, inclusions: [], price: null, meta: [], available: true, detailsPending: true }));
