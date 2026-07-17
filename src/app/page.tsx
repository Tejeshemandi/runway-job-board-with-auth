"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import JobRow from "@/components/JobRow";
import SearchFilters, { Filters } from "@/components/SearchFilters";
import { fetchJobs } from "@/lib/jobs";
import { Job } from "@/lib/types";
import { getSavedJobIds, toggleSavedJob } from "@/lib/utils";

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState<string[]>(() => getSavedJobIds());
  const [filters, setFilters] = useState<Filters>({
    query: "",
    workMode: "All",
    jobType: "All",
  });

  useEffect(() => {
    fetchJobs().then((data) => {
      setJobs(data);
      setLoading(false);
    });
  }, []);

  const handleToggleSave = (id: string) => setSaved(toggleSavedJob(id));

  const filtered = useMemo(() => {
    return jobs.filter((job) => {
      const q = filters.query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        job.role.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.tags.some((t) => t.toLowerCase().includes(q));
      const matchesMode =
        filters.workMode === "All" || job.work_mode === filters.workMode;
      const matchesType =
        filters.jobType === "All" || job.job_type === filters.jobType;
      return matchesQuery && matchesMode && matchesType && job.status === "open";
    });
  }, [jobs, filters]);

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-10">
        <section className="mb-10">
          <div className="flex items-baseline gap-3 mb-2">
            <span className="font-mono text-xs text-signal uppercase tracking-widest">
              ● Board live
            </span>
            <span className="font-mono text-xs text-slate">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <h1 className="font-mono text-3xl sm:text-4xl text-paper tracking-tight leading-tight">
            Every open role,
            <br />
            <span className="text-amber">one departures board.</span>
          </h1>
          <p className="text-slate mt-3 max-w-xl">
            No noise, no algorithm. Just where every role is headed, who&apos;s
            hiring, and when the gate closes.
          </p>
        </section>

        <SearchFilters
          filters={filters}
          onChange={setFilters}
          resultCount={filtered.length}
        />

        <div className="border border-hairline rounded-sm overflow-hidden">
          <div className="grid grid-cols-12 gap-3 px-4 py-2.5 bg-board-raised border-b border-hairline font-mono text-[10px] uppercase tracking-widest text-slate">
            <div className="col-span-12 sm:col-span-4">Role / Company</div>
            <div className="col-span-6 sm:col-span-2">Location</div>
            <div className="col-span-6 sm:col-span-2">Mode</div>
            <div className="col-span-6 sm:col-span-2">Salary</div>
            <div className="col-span-5 sm:col-span-1">Posted</div>
            <div className="col-span-1" />
          </div>

          {loading && (
            <div className="px-4 py-10 text-center font-mono text-sm text-slate">
              Loading the board…
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="px-4 py-14 text-center">
              <p className="font-mono text-sm text-paper">
                No departures match those filters.
              </p>
              <p className="text-slate text-sm mt-1">
                Try clearing a filter or searching a broader term.
              </p>
            </div>
          )}

          {!loading &&
            filtered.map((job, i) => (
              <JobRow
                key={job.id}
                job={job}
                index={i}
                saved={saved.includes(job.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
        </div>
      </main>

      <footer className="border-t border-hairline mt-16">
        <div className="mx-auto max-w-6xl px-6 py-6 text-xs text-slate font-mono flex justify-between">
          <span>RUNWAY — built with Next.js, Tailwind &amp; Supabase</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}
