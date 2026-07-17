"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import AuthGate from "@/components/AuthGate";
import { createJob } from "@/lib/jobs";
import { JobType, WorkMode } from "@/lib/types";

const emptyForm = {
  role: "",
  company: "",
  location: "",
  work_mode: "Onsite" as WorkMode,
  job_type: "Full-time" as JobType,
  salary_min: "",
  salary_max: "",
  currency: "INR",
  tags: "",
  description: "",
  requirements: "",
  company_site: "",
  closes_at: "",
};

export default function PostJobPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const update = (key: keyof typeof emptyForm, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");

    const result = await createJob({
      role: form.role,
      company: form.company,
      location: form.location,
      work_mode: form.work_mode,
      job_type: form.job_type,
      salary_min: form.salary_min ? Number(form.salary_min) : null,
      salary_max: form.salary_max ? Number(form.salary_max) : null,
      currency: form.currency,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      description: form.description,
      requirements: form.requirements
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean),
      company_site: form.company_site || null,
      closes_at: form.closes_at || null,
    });

    if (result.ok) {
      router.push("/");
    } else {
      setStatus("error");
      setErrorMsg(result.error ?? "Couldn't file this role. Please try again.");
    }
  };

  const inputClass =
    "w-full bg-board border border-hairline rounded-sm px-3 py-2.5 text-sm text-paper focus:outline-none focus:border-amber font-mono";
  const labelClass = "block text-xs font-mono uppercase tracking-widest text-slate mb-1.5";

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-6 py-10">
        <p className="font-mono text-xs uppercase tracking-widest text-amber mb-1">
          File a flight plan
        </p>
        <h1 className="font-mono text-2xl text-paper mb-1">Post a role</h1>
        <p className="text-slate text-sm mb-8">
          Fill in the details below — this shows up on the departures board immediately.
        </p>

        <AuthGate
          eyebrow="Recruiter check-in"
          title="Sign in to post a role"
          description="Creating an account keeps your postings tied to you so you can edit or close them later."
        >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Role title</label>
              <input required value={form.role} onChange={(e) => update("role", e.target.value)} className={inputClass} placeholder="Frontend Engineer" />
            </div>
            <div>
              <label className={labelClass}>Company</label>
              <input required value={form.company} onChange={(e) => update("company", e.target.value)} className={inputClass} placeholder="Acme Inc." />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Location</label>
              <input required value={form.location} onChange={(e) => update("location", e.target.value)} className={inputClass} placeholder="Hyderabad, IN" />
            </div>
            <div>
              <label className={labelClass}>Company site (optional)</label>
              <input value={form.company_site} onChange={(e) => update("company_site", e.target.value)} className={inputClass} placeholder="https://…" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Work mode</label>
              <select value={form.work_mode} onChange={(e) => update("work_mode", e.target.value)} className={inputClass}>
                <option>Onsite</option>
                <option>Hybrid</option>
                <option>Remote</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Job type</label>
              <select value={form.job_type} onChange={(e) => update("job_type", e.target.value)} className={inputClass}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Closes on</label>
              <input type="date" value={form.closes_at} onChange={(e) => update("closes_at", e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Min salary</label>
              <input type="number" value={form.salary_min} onChange={(e) => update("salary_min", e.target.value)} className={inputClass} placeholder="800000" />
            </div>
            <div>
              <label className={labelClass}>Max salary</label>
              <input type="number" value={form.salary_max} onChange={(e) => update("salary_max", e.target.value)} className={inputClass} placeholder="1400000" />
            </div>
            <div>
              <label className={labelClass}>Currency</label>
              <input value={form.currency} onChange={(e) => update("currency", e.target.value)} className={inputClass} placeholder="INR" />
            </div>
          </div>

          <div>
            <label className={labelClass}>Tags (comma-separated)</label>
            <input value={form.tags} onChange={(e) => update("tags", e.target.value)} className={inputClass} placeholder="React, TypeScript, Tailwind" />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea required rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Requirements (one per line)</label>
            <textarea rows={4} value={form.requirements} onChange={(e) => update("requirements", e.target.value)} className={inputClass} placeholder={"2+ years with React\nComfort with REST APIs"} />
          </div>

          {status === "error" && <p className="text-urgent text-xs font-mono">{errorMsg}</p>}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full font-mono text-xs uppercase tracking-widest bg-amber text-board py-3 rounded-sm hover:bg-amber/90 transition-colors disabled:opacity-60"
          >
            {status === "submitting" ? "Filing…" : "Post role to the board"}
          </button>
        </form>
        </AuthGate>
      </main>
    </>
  );
}
