"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { submitApplication } from "@/lib/jobs";

interface ApplyModalProps {
  jobId: string;
  role: string;
  company: string;
  defaultName?: string;
  defaultEmail?: string;
  onClose: () => void;
}

export default function ApplyModal({
  jobId,
  role,
  company,
  defaultName = "",
  defaultEmail = "",
  onClose,
}: ApplyModalProps) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [resumeUrl, setResumeUrl] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    const result = await submitApplication({
      job_id: jobId,
      name,
      email,
      resume_url: resumeUrl || null,
      cover_note: note || null,
    });
    if (result.ok) {
      setStatus("done");
    } else {
      setStatus("error");
      setErrorMsg(result.error ?? "Something went wrong. Please try again.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-board-raised border border-hairline rounded-sm p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-slate hover:text-paper"
        >
          <X size={18} />
        </button>

        {status === "done" ? (
          <div className="py-6 text-center">
            <p className="font-mono text-signal text-lg mb-2">✓ Boarding confirmed</p>
            <p className="text-slate text-sm">
              Your application for <span className="text-paper">{role}</span> at{" "}
              <span className="text-paper">{company}</span> is in. Keep an eye on your
              inbox.
            </p>
            <button
              onClick={onClose}
              className="mt-5 font-mono text-xs uppercase tracking-widest border border-hairline px-4 py-2 rounded-sm hover:border-amber hover:text-amber transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <p className="font-mono text-xs uppercase tracking-widest text-amber mb-1">
              Boarding pass
            </p>
            <h2 className="font-mono text-lg text-paper mb-4">
              Apply — {role} at {company}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate mb-1">
                  Full name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-board border border-hairline rounded-sm px-3 py-2 text-sm text-paper focus:outline-none focus:border-amber"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate mb-1">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-board border border-hairline rounded-sm px-3 py-2 text-sm text-paper focus:outline-none focus:border-amber"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate mb-1">
                  Resume link (Drive, GitHub, portfolio…)
                </label>
                <input
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  placeholder="https://…"
                  className="w-full bg-board border border-hairline rounded-sm px-3 py-2 text-sm text-paper focus:outline-none focus:border-amber"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate mb-1">
                  Note to the hiring team (optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  className="w-full bg-board border border-hairline rounded-sm px-3 py-2 text-sm text-paper focus:outline-none focus:border-amber resize-none"
                />
              </div>

              {status === "error" && (
                <p className="text-urgent text-xs font-mono">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full font-mono text-xs uppercase tracking-widest bg-amber text-board py-2.5 rounded-sm hover:bg-amber/90 transition-colors disabled:opacity-60"
              >
                {status === "submitting" ? "Submitting…" : "Submit application"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
