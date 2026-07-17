"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Job } from "@/lib/types";
import { formatSalary, daysAgo, daysUntil } from "@/lib/utils";

interface JobRowProps {
  job: Job;
  index: number;
  saved: boolean;
  onToggleSave: (id: string) => void;
}

export default function JobRow({ job, index, saved, onToggleSave }: JobRowProps) {
  const closing = daysUntil(job.closes_at);
  const isUrgent = closing?.startsWith("Closes in") && parseInt(closing) <= 3;

  return (
    <div
      className="flap-row group"
      style={{ animationDelay: `${Math.min(index * 45, 450)}ms` }}
    >
      <Link
        href={`/jobs/${job.id}`}
        className="grid grid-cols-12 gap-3 items-center border-b border-flap-line px-4 py-4 hover:bg-board-raised transition-colors"
      >
        <div className="col-span-12 sm:col-span-4 flex flex-col">
          <span className="font-mono text-paper text-base tracking-tight">
            {job.role}
          </span>
          <span className="text-slate text-sm">{job.company}</span>
        </div>

        <div className="col-span-6 sm:col-span-2 font-mono text-sm text-slate tabular">
          {job.location}
        </div>

        <div className="col-span-6 sm:col-span-2 font-mono text-xs uppercase tracking-wider">
          <span className="inline-block px-2 py-0.5 rounded-sm border border-hairline text-slate">
            {job.work_mode}
          </span>
        </div>

        <div className="col-span-6 sm:col-span-2 font-mono text-sm text-paper tabular">
          {formatSalary(job.salary_min, job.salary_max, job.currency)}
        </div>

        <div className="col-span-5 sm:col-span-1 font-mono text-xs text-slate tabular">
          {daysAgo(job.posted_at)}
        </div>

        <div className="col-span-1 flex justify-end">
          <button
            aria-label={saved ? "Remove from saved jobs" : "Save job"}
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(job.id);
            }}
            className="text-slate hover:text-amber transition-colors"
          >
            {saved ? <BookmarkCheck size={18} className="text-amber" /> : <Bookmark size={18} />}
          </button>
        </div>
      </Link>
      {closing && (
        <div
          className={`px-4 -mt-[1px] pb-1 text-[10px] font-mono uppercase tracking-widest ${
            isUrgent ? "text-urgent" : "text-slate/60"
          }`}
        >
          {closing}
        </div>
      )}
    </div>
  );
}
