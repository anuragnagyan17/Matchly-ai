import { useRef, useState } from "react";
import { useDemo } from "../context/DemoContext";

export default function UploadForm({ onSubmit, loading }) {
  const { isDemoMode } = useDemo();
  const [resumeFile, setResumeFile] = useState(null);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdText, setJdText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  function handleFiles(files) {
    if (files && files[0]) setResumeFile(files[0]);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isDemoMode || !resumeFile || !jdText.trim()) return;
    onSubmit({ resumeFile, jdText, jobTitle, company });
  }

  const canSubmit = !isDemoMode && resumeFile && jdText.trim().length > 20 && !loading;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-border rounded-xl2 p-7 shadow-sm"
    >
      <h2 className="font-display font-semibold text-xl mb-1">
        Check your match
      </h2>
      <p className="text-sm text-muted mb-6">
        Supports PDF and DOCX resumes, up to 5MB.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 cursor-pointer transition-colors ${
          dragActive
            ? "border-brand bg-brand/5"
            : resumeFile
            ? "border-matched bg-matched/5"
            : "border-border hover:border-brand/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {resumeFile ? (
          <>
            <div className="h-9 w-9 rounded-full bg-matched/10 flex items-center justify-center text-matched font-semibold">
              ✓
            </div>
            <p className="font-medium text-sm">{resumeFile.name}</p>
            <p className="text-xs text-muted">Click to choose a different file</p>
          </>
        ) : (
          <>
            <div className="h-9 w-9 rounded-full bg-brand/10 flex items-center justify-center text-brand font-semibold">
              ↑
            </div>
            <p className="font-medium text-sm">Drop your resume here</p>
            <p className="text-xs text-muted">or click to browse</p>
          </>
        )}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <label className="block">
          <span className="text-sm font-medium text-ink">
            Job title <span className="text-muted font-normal">(optional)</span>
          </span>
          <input
            type="text"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="e.g. Senior Backend Engineer"
            className="mt-1.5 w-full rounded-lg border border-border bg-canvas/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-ink">
            Company <span className="text-muted font-normal">(optional)</span>
          </span>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Acme Corp"
            className="mt-1.5 w-full rounded-lg border border-border bg-canvas/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
          />
        </label>
      </div>

      <label className="block mt-4">
        <span className="text-sm font-medium text-ink">Job description</span>
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here..."
          rows={7}
          className="mt-2 w-full rounded-lg border border-border bg-canvas/50 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand resize-none"
        />
      </label>

      {isDemoMode && (
        <p className="mt-4 text-xs text-muted">
          This is a read-only demo — register for your own account to analyze
          resumes.
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-6 w-full rounded-lg bg-brand text-white font-medium py-3 text-sm transition-colors hover:bg-brand-dark disabled:bg-border disabled:text-muted disabled:cursor-not-allowed"
      >
        {loading ? "Analyzing…" : "Analyze match"}
      </button>
    </form>
  );
}
