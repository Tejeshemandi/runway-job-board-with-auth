import { supabase, isSupabaseConfigured } from "./supabase";
import { mockJobs } from "./mockData";
import { Job, Applicant } from "./types";

export async function fetchJobs(): Promise<Job[]> {
  if (!isSupabaseConfigured || !supabase) return mockJobs;

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("posted_at", { ascending: false });

  if (error || !data || data.length === 0) return mockJobs;
  return data as Job[];
}

export async function fetchJobById(id: string): Promise<Job | null> {
  if (!isSupabaseConfigured || !supabase) {
    return mockJobs.find((j) => j.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return mockJobs.find((j) => j.id === id) ?? null;
  return data as Job;
}

export async function createJob(
  job: Omit<Job, "id" | "posted_at" | "status">
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error:
        "Supabase isn't configured for this deployment, so new postings can't be saved yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable it.",
    };
  }

  const { error } = await supabase.from("jobs").insert([
    {
      ...job,
      posted_at: new Date().toISOString().slice(0, 10),
      status: "open",
    },
  ]);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function submitApplication(
  applicant: Applicant
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error:
        "Supabase isn't configured for this deployment, so applications can't be recorded yet.",
    };
  }

  const { error } = await supabase.from("applicants").insert([applicant]);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
