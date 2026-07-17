"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import JobRow from "@/components/JobRow";
import { fetchJobs } from "@/lib/jobs";
import { Job } from "@/lib/types";
import { getSavedJobIds, toggleSavedJob } from "@/lib/utils";

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [saved, setSaved] = useState<string[]>(() => getSavedJobIds());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = getSavedJobIds();
    fetchJobs().then((all) => {
      setJobs(all.filter((j) => ids.includes(j.id)));
      setLoading(false);
    });
  }, []);

  const handleToggleSave = (id: string) => {
    const next = toggleSavedJob(id);
    setSaved(next);
    setJobs((prev) => prev.filter((j) => next.includes(j.id)));
  };

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-6xl w-full px-6 py-10">
        <p className="font-mono text-xs uppercase tracking-widest text-amber mb-1">
          Your gate list
        </p>
        <h1 className="font-mono text-2xl text-paper mb-8">Saved roles</h1>

        {loading && (
          <p className="font-mono text-sm text-slate">Loading…</p>
        )}

        {!loading && jobs.length === 0 && (
          <div className="border border-hairline rounded-sm px-6 py-14 text-center">
            <p className="font-mono text-sm text-paper">Nothing saved yet.</p>
            <p className="text-slate text-sm mt-1">
              Tap the bookmark icon on any role to add it here.
            </p>
          </div>
        )}

        {!loading && jobs.length > 0 && (
          <div className="border border-hairline rounded-sm overflow-hidden">
            {jobs.map((job, i) => (
              <JobRow
                key={job.id}
                job={job}
                index={i}
                saved={saved.includes(job.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
