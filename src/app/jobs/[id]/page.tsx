"use client";

import { useEffect, useState, use as usePromise } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Clock, Bookmark, BookmarkCheck } from "lucide-react";
import Header from "@/components/Header";
import ApplyModal from "@/components/ApplyModal";
import { fetchJobById } from "@/lib/jobs";
import { Job } from "@/lib/types";
import { formatSalary, daysAgo, daysUntil, getSavedJobIds, toggleSavedJob } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = usePromise(params);
  const router = useRouter();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null | undefined>(undefined);
  const [saved, setSaved] = useState(() => getSavedJobIds().includes(id));
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchJobById(id).then(setJob);
  }, [id]);

  if (job === undefined) {
    return (
      <>
        <Header />
        <main className="flex-1 mx-auto max-w-3xl px-6 py-16 text-center font-mono text-slate">
          Pulling up the boarding pass…
        </main>
      </>
    );
  }

  if (job === null) {
    return (
      <>
        <Header />
        <main className="flex-1 mx-auto max-w-3xl px-6 py-16 text-center">
          <p className="font-mono text-paper text-lg mb-2">Flight not found.</p>
          <p className="text-slate text-sm mb-6">
            This role may have been taken off the board.
          </p>
          <Link href="/" className="font-mono text-xs uppercase tracking-widest text-amber">
            ← Back to departures
          </Link>
        </main>
      </>
    );
  }

  const closing = daysUntil(job.closes_at);

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-3xl w-full px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-slate hover:text-amber transition-colors mb-6"
        >
          <ArrowLeft size={14} /> Back to departures
        </Link>

        <div className="border border-hairline rounded-sm bg-board-raised">
          {/* Boarding pass header strip */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-dashed border-hairline">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-amber mb-1">
                Now boarding
              </p>
              <h1 className="font-mono text-2xl text-paper tracking-tight">
                {job.role}
              </h1>
              <p className="text-slate">{job.company}</p>
            </div>
            <button
              aria-label={saved ? "Remove from saved jobs" : "Save job"}
              onClick={() => {
                toggleSavedJob(id);
                setSaved((prev) => !prev);
              }}
              className="text-slate hover:text-amber transition-colors"
            >
              {saved ? <BookmarkCheck size={22} className="text-amber" /> : <Bookmark size={22} />}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-6 py-4 border-b border-hairline font-mono text-xs">
            <div>
              <p className="text-slate uppercase tracking-widest mb-1 flex items-center gap-1">
                <MapPin size={12} /> Location
              </p>
              <p className="text-paper">{job.location}</p>
            </div>
            <div>
              <p className="text-slate uppercase tracking-widest mb-1">Mode</p>
              <p className="text-paper">{job.work_mode}</p>
            </div>
            <div>
              <p className="text-slate uppercase tracking-widest mb-1">Type</p>
              <p className="text-paper">{job.job_type}</p>
            </div>
            <div>
              <p className="text-slate uppercase tracking-widest mb-1">Salary</p>
              <p className="text-paper">
                {formatSalary(job.salary_min, job.salary_max, job.currency)}
              </p>
            </div>
          </div>

          <div className="px-6 py-5">
            <p className="text-paper leading-relaxed whitespace-pre-line">
              {job.description}
            </p>

            <h2 className="font-mono text-xs uppercase tracking-widest text-amber mt-6 mb-2">
              What you&apos;ll need
            </h2>
            <ul className="space-y-1.5">
              {job.requirements.map((r, i) => (
                <li key={i} className="text-paper text-sm flex gap-2">
                  <span className="text-amber">—</span> {r}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2 mt-6">
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[10px] uppercase tracking-widest border border-hairline rounded-sm px-2 py-1 text-slate"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-6 py-4 border-t border-dashed border-hairline">
            <div className="font-mono text-xs text-slate flex items-center gap-1.5">
              <Clock size={12} />
              Posted {daysAgo(job.posted_at)}
              {closing && <span className="text-urgent ml-2">{closing}</span>}
            </div>
            <button
              onClick={() =>
                user
                  ? setApplying(true)
                  : router.push(`/login?redirect=${encodeURIComponent(`/jobs/${job.id}`)}`)
              }
              className="font-mono text-xs uppercase tracking-widest bg-amber text-board px-5 py-2.5 rounded-sm hover:bg-amber/90 transition-colors"
            >
              Apply now
            </button>
          </div>
        </div>
      </main>

      {applying && (
        <ApplyModal
          jobId={job.id}
          role={job.role}
          company={job.company}
          defaultName={user?.name}
          defaultEmail={user?.email}
          onClose={() => setApplying(false)}
        />
      )}
    </>
  );
}
