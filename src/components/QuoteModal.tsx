"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QUOTE } from "@/lib/constants";

/*
  Site-wide "Get a quote" modal. Any link whose href is exactly "#quote"
  (QUOTE_HREF) opens it — Navbar / Hero / Footer "Get Started", Collaborate,
  service pages, etc. Visiting /#quote (or the old /contact, which redirects
  there via next.config.ts) opens it on load.

  Submissions go to Web3Forms, which emails them to the inbox the access key
  was created for (teamsq.business@gmail.com). Key lives in
  NEXT_PUBLIC_WEB3FORMS_KEY — set it in .env.local AND in Vercel env vars.
*/

export const QUOTE_HREF = "#quote";

type Status = "idle" | "sending" | "sent" | "error";

const inputCls =
  "w-full rounded-lg bg-[#f2f2f2] border border-transparent px-4 py-3 text-base md:text-[15px] text-black placeholder:text-[#9a9a9a] outline-none transition-colors focus:bg-white focus:border-accent focus:ring-2 focus:ring-accent/30";

export default function QuoteModal() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const close = useCallback(() => setOpen(false), []);

  // Open from any #quote link (capture phase so it runs before next/link)
  // and from a #quote hash on load / hash change.
  useEffect(() => {
    function stripHash() {
      if (window.location.hash === QUOTE_HREF) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }
    function openModal() {
      setStatus((s) => (s === "sent" ? "idle" : s));
      setOpen(true);
    }
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (a && a.getAttribute("href") === QUOTE_HREF) {
        e.preventDefault();
        openModal();
      }
    }
    function onHash() {
      if (window.location.hash === QUOTE_HREF) {
        stripHash();
        openModal();
      }
    }
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHash);
    const t = window.setTimeout(onHash, 0); // deferred: avoids sync setState in effect
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHash);
      window.clearTimeout(t);
    };
  }, []);

  // Escape to close + lock page scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    // Autofocus on desktop only — on phones it pops the keyboard over the form.
    const focusT = window.matchMedia("(pointer: fine)").matches
      ? window.setTimeout(() => document.getElementById("quote-name")?.focus(), 80)
      : 0;
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
      window.clearTimeout(focusT);
    };
  }, [open, close]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // honeypot

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!accessKey) {
      setStatus("error");
      setErrorMsg("The form isn't connected yet.");
      return;
    }

    const name = String(data.get("name") || "").trim();
    setStatus("sending");
    setErrorMsg("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `New quote request — ${name}`,
          from_name: "SQ Productions Website",
          replyto: data.get("email"),
          name,
          email: data.get("email"),
          phone: data.get("phone") || "—",
          message: data.get("message"),
          page: window.location.href,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Request failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong sending your request.");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="quote-modal"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[9995] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y"
          onMouseDown={(e) => e.target === e.currentTarget && close()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-title"
        >
          {/* Mobile close button — pinned to the screen so it stays visible while
              the form scrolls. Sits on the overlay (no transform), so fixed works. */}
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="sm:hidden fixed top-5 right-5 z-[1] w-10 h-10 rounded-full bg-white text-black shadow-[0_2px_12px_rgba(0,0,0,0.25)] flex items-center justify-center"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative w-full min-w-0 max-w-[1000px] my-auto grid grid-cols-[minmax(0,1fr)] md:grid-cols-[0.82fr_1fr] rounded-2xl overflow-hidden shadow-2xl"
          >
            {/* ── Left brand panel ── */}
            <div className="relative hidden md:flex flex-col justify-between overflow-hidden p-10 text-white bg-[radial-gradient(120%_90%_at_100%_0%,#2a1606_0%,#0d0d0d_55%,#0a0a0a_100%)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-white/80">
                  {QUOTE.brand}
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_12px_3px_rgba(248,120,0,0.6)]" />
              </div>

              <div className="relative z-10">
                <span className="inline-block mb-6 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-bold tracking-[0.2em] uppercase text-white/80">
                  {QUOTE.pill}
                </span>
                <h2 className="text-[44px] leading-[1.05] font-bold tracking-tight">
                  {QUOTE.headline.map((line) => (
                    <span key={line} className="block">{line}</span>
                  ))}
                </h2>
              </div>

              <span className="relative z-10 inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[12px] text-white/75">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                {QUOTE.replyNote}
              </span>

              {/* decorative arc */}
              <span
                aria-hidden
                className="absolute -right-24 -bottom-24 w-[340px] h-[340px] rounded-full border-[28px] border-white/[0.04]"
              />
            </div>

            {/* ── Right form panel ── */}
            <div className="relative min-w-0 bg-white text-black p-6 sm:p-10">
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="hidden sm:flex absolute top-6 right-6 w-10 h-10 rounded-full bg-[#f2f2f2] items-center justify-center hover:bg-[#e6e6e6] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M1 1l12 12M13 1L1 13" />
                </svg>
              </button>

              <p className="pr-12 text-[11px] font-bold tracking-[0.2em] uppercase text-[#8a8a8a] mb-2">
                {QUOTE.eyebrow}
              </p>
              <h2 id="quote-title" className="pr-12 sm:pr-0 text-[34px] sm:text-[40px] leading-tight font-semibold tracking-tight mb-2">
                {QUOTE.heading}
              </h2>

              {status === "sent" ? (
                <div className="py-10">
                  <div className="w-12 h-12 rounded-full bg-accent/15 text-accent flex items-center justify-center mb-5">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{QUOTE.successHeading}</h3>
                  <p className="text-[#666] mb-8 max-w-sm">{QUOTE.successText}</p>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-lg bg-black text-white px-6 py-3 text-[13px] font-bold tracking-[0.12em] uppercase hover:bg-accent hover:text-black transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-[#777] text-[15px] mb-7">{QUOTE.subtext}</p>
                  <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:gap-5">
                    {/* honeypot */}
                    <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" />

                    <label className="block">
                      <span className="block text-[13px] font-semibold mb-2">Your name</span>
                      <input id="quote-name" name="name" required autoComplete="name" placeholder={QUOTE.placeholders.name} className={inputCls} />
                    </label>

                    <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
                      <label className="block">
                        <span className="block text-[13px] font-semibold mb-2">Email address</span>
                        <input name="email" type="email" required autoComplete="email" placeholder={QUOTE.placeholders.email} className={inputCls} />
                      </label>
                      <label className="block">
                        <span className="block text-[13px] font-semibold mb-2">
                          Phone <span className="font-normal text-[#999]">(optional)</span>
                        </span>
                        <input name="phone" type="tel" autoComplete="tel" placeholder={QUOTE.placeholders.phone} className={inputCls} />
                      </label>
                    </div>

                    <label className="block">
                      <span className="block text-[13px] font-semibold mb-2">Tell us about your project</span>
                      <textarea name="message" required rows={4} placeholder={QUOTE.placeholders.message} className={`${inputCls} resize-y min-h-[110px]`} />
                    </label>

                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="group flex items-center justify-between rounded-lg bg-black text-white px-5 py-4 text-[13px] font-bold tracking-[0.12em] uppercase transition-colors hover:bg-accent hover:text-black disabled:opacity-70"
                    >
                      {status === "sending" ? "Sending…" : QUOTE.submitLabel}
                      {status === "sending" ? (
                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      )}
                    </button>

                    {status === "error" ? (
                      <p className="text-[13px] text-red-600" role="alert">
                        {errorMsg} Please email us at{" "}
                        <a href={`mailto:${QUOTE.recipientEmail}`} className="underline break-all">{QUOTE.recipientEmail}</a>.
                      </p>
                    ) : (
                      <p className="text-[12px] text-[#999]">
                        Prefer email? Write to{" "}
                        <a href={`mailto:${QUOTE.recipientEmail}`} className="underline break-all hover:text-black">{QUOTE.recipientEmail}</a>
                      </p>
                    )}
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
