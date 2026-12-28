import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, Mail, Phone } from 'lucide-react';
import { CONTACT } from '../data/portfolioData';
import { VenomButton } from './VenomButton';
import { FlyThroughTransition } from './ScrollTextFX';

interface ContactSectionProps {
  prefillMessage: string;
}

type CopyTarget = 'whatsapp' | 'phone' | 'email' | null;

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.48A9.92 9.92 0 1 0 12.04 2zm0 18.1a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.09.88.83-3-.2-.31a8.2 8.2 0 1 1 6.93 3.75zm4.5-6.13c-.25-.13-1.47-.73-1.7-.81-.23-.08-.39-.13-.56.13-.16.25-.64.81-.79.98-.14.17-.29.19-.54.06a6.73 6.73 0 0 1-1.98-1.22 7.45 7.45 0 0 1-1.37-1.7c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.13.16 1.75 2.68 4.25 3.75.6.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29z" />
    </svg>
  );
}

export function ContactSection({ prefillMessage }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState<CopyTarget>(null);

  const copyTimerRef = useRef<number | null>(null);
  const submitTimerRef = useRef<number | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!prefillMessage) return;
    setMessage(prefillMessage);
    setSubmitted(false);
    const focusTimer = window.setTimeout(() => {
      messageInputRef.current?.focus();
    }, 350);
    return () => window.clearTimeout(focusTimer);
  }, [prefillMessage]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (submitTimerRef.current !== null) window.clearTimeout(submitTimerRef.current);
    };
  }, []);

  const handleCopy = async (target: Exclude<CopyTarget, null>, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = value;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }

    setCopied(target);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(null);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setSubmitted(false);

    if (submitTimerRef.current !== null) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      submitTimerRef.current = null;
    }, 800);
  };

  return (
    <>
      <FlyThroughTransition text="LET’S TALK" />
      <section
        id="contact"
        className="relative z-20 py-24 md:py-32 px-5 md:px-12 lg:px-20"
      >
        {/* Centered heading */}
        <div className="max-w-4xl mx-auto mb-12 flex flex-col items-center text-center">
          <p className="text-[#cfa96e] text-xs font-semibold uppercase tracking-[0.25em]">
            {CONTACT.eyebrow}
          </p>
          <h2 className="mt-3 font-display font-light text-5xl md:text-7xl uppercase tracking-tight text-[#faf5ec] leading-[0.95]">
            CONTACT<span className="text-[#cfa96e]">.</span>
          </h2>
          <div className="mt-4 h-1.5 w-20 rounded-full bg-[#cfa96e]" />
        </div>

        {/* Quick-contact cards */}
        <div className="max-w-4xl mx-auto flex flex-col gap-3.5 mb-5">
          {/* WhatsApp card */}
          <div className="whatsapp-card glass glass-hover rounded-2xl px-6 py-5 flex items-center justify-between gap-4 group">
            <a
              href={CONTACT.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 min-w-0 flex-1"
            >
              <span className="w-12 h-12 rounded-xl bg-[#25d366]/15 border border-[#25d366]/35 flex items-center justify-center text-[#25d366] shrink-0 transition-transform duration-300 group-hover:scale-105">
                <WhatsAppIcon />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#c8bfa9]">{CONTACT.whatsapp.label}</p>
                <p className="text-lg font-semibold text-[#faf5ec] tabular-nums truncate">
                  {CONTACT.whatsapp.value}
                </p>
              </div>
            </a>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={CONTACT.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#25d366] opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0"
              >
                Chat now <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('whatsapp', CONTACT.whatsapp.value)}
                aria-label="Copy WhatsApp number"
                className="w-9 h-9 rounded-lg border border-[#e8d5b7]/15 bg-[#0f1830]/60 hover:bg-[#182547]/80 hover:border-[#25d366]/50 flex items-center justify-center text-[#e8dfd0] hover:text-white transition-all duration-200"
              >
                {copied === 'whatsapp' ? (
                  <Check className="w-4 h-4 text-[#25d366] scale-110 transition-transform" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Call card */}
          <div className="glass glass-hover rounded-2xl px-6 py-5 flex items-center justify-between gap-4 group">
            <a href={CONTACT.phone.href} className="flex items-center gap-4 min-w-0 flex-1">
              <span className="w-12 h-12 rounded-xl border border-[#cfa96e]/40 bg-[#cfa96e]/12 flex items-center justify-center text-[#e8d5b7] shrink-0 transition-transform duration-300 group-hover:scale-105">
                <Phone className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#c8bfa9]">{CONTACT.phone.label}</p>
                <p className="text-lg font-semibold text-[#faf5ec] tabular-nums truncate">
                  {CONTACT.phone.value}
                </p>
              </div>
            </a>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={CONTACT.phone.href}
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#e8d5b7] opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0"
              >
                Call now <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('phone', CONTACT.phone.value)}
                aria-label="Copy phone number"
                className="w-9 h-9 rounded-lg border border-[#e8d5b7]/15 bg-[#0f1830]/60 hover:bg-[#182547]/80 hover:border-[#cfa96e]/55 flex items-center justify-center text-[#e8dfd0] hover:text-white transition-all duration-200"
              >
                {copied === 'phone' ? (
                  <Check className="w-4 h-4 text-emerald-400 scale-110 transition-transform" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Glass form card */}
        <div className="max-w-4xl mx-auto glass rounded-3xl p-6 sm:p-8">
          {/* Direct Inquiries header bar */}
          <div className="rounded-xl bg-[#0b1224]/65 border border-[#e8d5b7]/15 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-7">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-lg border border-[#cfa96e]/35 bg-[#cfa96e]/12 flex items-center justify-center text-[#cfa96e] shrink-0">
                <Mail className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#c8bfa9]">{CONTACT.email.label}</p>
                <div className="flex items-center gap-2 min-w-0">
                  <a
                    href={CONTACT.email.href}
                    className="text-sm sm:text-base font-medium text-[#faf5ec] hover:text-[#e8d5b7] transition-colors truncate"
                  >
                    {CONTACT.email.value}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', CONTACT.email.value)}
                    aria-label="Copy email address"
                    className="p-1 rounded-md text-[#c8bfa9] hover:text-[#faf5ec] hover:bg-[#182547]/70 transition-colors shrink-0"
                  >
                    {copied === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 pl-12 sm:pl-0">
              <span
                aria-hidden="true"
                className="soft-pulse w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.75)]"
              />
              <span className="text-xs font-medium text-emerald-300">
                {CONTACT.email.status}
              </span>
            </div>
          </div>

          {/* Contact form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#e8dfd0] mb-2"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="glass-input rounded-xl px-4 py-3.5 w-full text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#e8dfd0] mb-2"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@company.com"
                  className="glass-input rounded-xl px-4 py-3.5 w-full text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#e8dfd0] mb-2"
              >
                Message &amp; Project Scope
              </label>
              <textarea
                ref={messageInputRef}
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about what you're building, target timeline, and key goals..."
                className="glass-input rounded-xl px-4 py-3.5 w-full text-sm resize-y"
              />
            </div>

            {submitted && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3.5 flex items-start gap-3 text-emerald-200 transition-all duration-300"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold text-emerald-300">Message sent successfully</p>
                  <p className="text-[#e8dfd0] mt-0.5">
                    Thanks for reaching out! I&apos;ll get back to you shortly at your email.
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end">
              <VenomButton
                type="submit"
                label="Send Message"
                loading={submitting}
                width={196}
                height={58}
              />
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
