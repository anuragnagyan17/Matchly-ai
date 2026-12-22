import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { submitContact } from "../api";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function validate() {
    const errs = {};
    if (!name.trim()) errs.name = "Name is required.";
    if (!email.trim()) {
      errs.email = "Email is required.";
    } else if (!EMAIL_RE.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!message.trim()) errs.message = "Message is required.";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);

    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await submitContact({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || "Could not send message. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 px-4 sm:px-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <Header />

          <div className="max-w-lg mx-auto mt-10 rounded-xl2 border border-border bg-surface p-8">
            <h1 className="font-display font-semibold text-2xl tracking-tight text-ink">
              Contact
            </h1>
            <p className="text-sm text-muted mt-1">
              Have a question or feedback? Send a message below.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-lg border border-matched/30 bg-matched/5 px-4 py-4 text-sm text-matched font-medium">
                Thanks — I&apos;ll get back to you soon.
              </div>
            ) : (
              <>
                {submitError && (
                  <div className="mt-4 rounded-lg border border-missing/30 bg-missing/5 px-4 py-2.5 text-sm text-missing">
                    {submitError}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="contact-name">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs text-missing">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="contact-email">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-missing">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="contact-message">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can I help?"
                      className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand resize-none"
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-xs text-missing">{fieldErrors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-50 transition-colors"
                  >
                    {loading ? "Sending..." : "Send message"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
