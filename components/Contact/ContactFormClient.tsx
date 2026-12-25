// components/Contact/ContactFormClient.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import TurnstileField, { type TurnstileHandle } from "./TurnstileField";

type FormT = {
  name: string;
  email: string;
  phone: string;
  message: string;
  send: string;
  sending: string;
  success: string;
  errorRequired: string;
  errorInvalidEmail: string;
  errorGeneric: string;
  errorRateLimit: string;
  errorCheck: string;
  trustNote: string;
};

const inputClass =
  "px-4 py-3.5 bg-white border border-slate-200 text-slate-900 outline-none rounded-sm w-full placeholder:text-slate-600 focus:ring-2 focus:ring-brand focus:border-brand transition-shadow";

export default function ContactFormClient({ t, siteKey: initialSiteKey = "" }: { t: FormT; siteKey?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  // The homepage is statically generated, so a key injected only at `next build`
  // would be empty in the Docker image. When the server render has no key, ask
  // the contact API, which reads TURNSTILE_SITE_KEY from the running container.
  const [siteKey, setSiteKey] = useState(initialSiteKey);
  const [turnstileReady, setTurnstileReady] = useState(initialSiteKey.length > 0);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      easing: "ease",
      once: true,
      anchorPlacement: "top-bottom",
    });
  }, []);

  useEffect(() => {
    if (initialSiteKey) return;
    let cancelled = false;

    fetch("/api/contact", { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("config"))))
      .then((data: { siteKey?: unknown }) => {
        if (cancelled) return;
        if (typeof data.siteKey === "string" && data.siteKey.trim()) {
          setSiteKey(data.siteKey.trim());
        }
      })
      .catch(() => {
        // Leave the widget off. The server also skips verification when the secret is unset.
      })
      .finally(() => {
        if (!cancelled) setTurnstileReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [initialSiteKey]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccess(false);

    if (!name || !email || !message) {
      setErrorMsg(t.errorRequired);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg(t.errorInvalidEmail);
      return;
    }

    if (siteKey && !turnstileToken) {
      setErrorMsg(t.errorCheck);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          message,
          ...(turnstileToken ? { turnstileToken } : {}),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        if (res.status === 429) setErrorMsg(t.errorRateLimit);
        else if (data?.error === "bot_check") setErrorMsg(t.errorCheck);
        else setErrorMsg(t.errorGeneric);
        return;
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      // Server errors are logged server-side; show the localized message to the visitor.
      setErrorMsg(t.errorGeneric);
    } finally {
      setLoading(false);
      turnstileRef.current?.reset();
    }
  };

  return (
    <div
      data-aos="zoom-in"
      data-aos-anchor-placement="top-center"
      className="p-5 sm:p-8 surface-card border-t-4 border-t-brand"
    >
      <form onSubmit={handleSubmit} noValidate>
        <label className="sr-only" htmlFor="name">
          {t.name}
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          type="text"
          placeholder={t.name}
          autoComplete="name"
          className={inputClass}
        />

        <label className="sr-only" htmlFor="email">
          {t.email}
        </label>
        <input
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder={t.email}
          autoComplete="email"
          className={`${inputClass} mt-4`}
          suppressHydrationWarning
        />

        <label className="sr-only" htmlFor="phone">
          {t.phone}
        </label>
        <input
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          placeholder={t.phone}
          autoComplete="tel"
          className={`${inputClass} mt-4`}
        />

        <label className="sr-only" htmlFor="message">
          {t.message}
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.message}
          className={`${inputClass} mt-4 h-[10rem] resize-none`}
        />

        {siteKey ? (
          <TurnstileField ref={turnstileRef} siteKey={siteKey} onToken={setTurnstileToken} />
        ) : null}

        <button
          type="submit"
          disabled={loading || !turnstileReady}
          className="btn-race mt-6 w-full sm:w-auto sm:px-12"
        >
          {loading ? t.sending : t.send}
        </button>

        <p className="mt-4 text-sm text-slate-500">{t.trustNote}</p>

        {errorMsg && (
          <p className="text-red-600 mt-4" role="alert">
            {errorMsg}
          </p>
        )}
        {success && (
          <p className="text-emerald-600 mt-4" role="status">
            {t.success}
          </p>
        )}
      </form>
    </div>
  );
}
