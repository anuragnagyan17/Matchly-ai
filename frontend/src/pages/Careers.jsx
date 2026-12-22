import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";

const LINKEDIN_URL = "";

export default function Careers() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 px-4 sm:px-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <Header />

          <div className="max-w-2xl mt-10 space-y-6">
            <div className="rounded-xl2 border border-border bg-surface p-8">
              <h1 className="font-display font-semibold text-3xl tracking-tight text-ink">
                We&apos;re not hiring right now
              </h1>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                Matchly.ai is a solo portfolio project built by one developer
                transitioning into Python and AI engineering. This page exists
                to be upfront about that rather than list fake openings.
              </p>
            </div>

            <div className="rounded-xl2 border border-border bg-surface p-8">
              <h2 className="font-display font-semibold text-lg text-ink">
                The story
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                I&apos;m a full-stack MERN developer moving into AI and Python
                backend roles. I built Matchly.ai to pair FastAPI, Gemini
                embeddings, and MongoDB with a real product workflow—solving a
                problem every job seeker actually runs into.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/"
                  className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark transition-colors"
                >
                  Back to home
                </Link>
                {LINKEDIN_URL && (
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50 transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
