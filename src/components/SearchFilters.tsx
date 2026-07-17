"use client";

import { Search } from "lucide-react";
import { JobType, WorkMode } from "@/lib/types";

export interface Filters {
  query: string;
  workMode: WorkMode | "All";
  jobType: JobType | "All";
}

interface SearchFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  resultCount: number;
}

const WORK_MODES: (WorkMode | "All")[] = ["All", "Remote", "Hybrid", "Onsite"];
const JOB_TYPES: (JobType | "All")[] = [
  "All",
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
];

export default function SearchFilters({
  filters,
  onChange,
  resultCount,
}: SearchFiltersProps) {
  return (
    <div className="border border-hairline bg-board-raised rounded-sm p-4 sm:p-5 mb-8">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate"
          />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Search role, company, or keyword…"
            className="w-full bg-board border border-hairline rounded-sm pl-9 pr-3 py-2.5 text-sm text-paper placeholder:text-slate/70 focus:outline-none focus:border-amber font-mono"
          />
        </div>

        <select
          value={filters.workMode}
          onChange={(e) =>
            onChange({ ...filters, workMode: e.target.value as Filters["workMode"] })
          }
          className="bg-board border border-hairline rounded-sm px-3 py-2.5 text-sm text-paper font-mono focus:outline-none focus:border-amber"
        >
          {WORK_MODES.map((m) => (
            <option key={m} value={m}>
              {m === "All" ? "All modes" : m}
            </option>
          ))}
        </select>

        <select
          value={filters.jobType}
          onChange={(e) =>
            onChange({ ...filters, jobType: e.target.value as Filters["jobType"] })
          }
          className="bg-board border border-hairline rounded-sm px-3 py-2.5 text-sm text-paper font-mono focus:outline-none focus:border-amber"
        >
          {JOB_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All types" : t}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 font-mono text-xs text-slate uppercase tracking-widest">
        {resultCount} {resultCount === 1 ? "departure" : "departures"} on the board
      </div>
    </div>
  );
}
