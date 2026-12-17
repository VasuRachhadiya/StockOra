"use client";

import { X, ShieldCheck, Scale, Lock } from "lucide-react";

interface LegalModalProps {
  open: boolean;
  onClose: () => void;
}

export function LegalModal({ open, onClose }: LegalModalProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <div>
              <h3
                id="legal-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Legal, Privacy &amp; Open-Source Compliance
              </h3>
              <p className="text-xs text-slate-500">
                Global Terms of Use, Privacy Notice, and MIT License
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close legal notice"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 text-xs leading-relaxed text-slate-600">
          <section className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="flex items-center gap-2 font-semibold text-emerald-900">
              <Lock className="h-4 w-4 text-emerald-700" />
              <span>Privacy-by-Design &amp; Zero Paid APIs</span>
            </div>
            <p className="mt-1.5 text-emerald-800">
              STOCKORA runs 100% self-contained using free, commercially
              permitted open-source software. It does not call paid external
              APIs, does not set advertising or tracking cookies, and does not
              transmit your stock data to third-party analytics services.
            </p>
          </section>

          <section>
            <h4 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Scale className="h-4 w-4 text-slate-500" />
              1. Terms of Use &amp; Disclaimer of Liability
            </h4>
            <p className="mt-1.5">
              This software is provided &ldquo;AS IS&rdquo;, without warranty of
              any kind, express or implied, including but not limited to the
              warranties of merchantability, fitness for a particular purpose, and
              non-infringement. Users and organizations operating STOCKORA are
              solely responsible for verifying the accuracy of entered stock
              records, maintaining regular database backups, and complying with
              applicable local tax, accounting, and data-protection laws.
            </p>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-slate-900">
              2. Global Data Protection (GDPR / CCPA / ePrivacy)
            </h4>
            <p className="mt-1.5">
              All records entered into STOCKORA are stored exclusively in your
              configured server database (Cloudflare D1 or local SQLite). No
              personal data is sold, shared, or monetized. Because STOCKORA uses
              no non-essential cookies or third-party trackers, no third-party
              tracking consent is required.
            </p>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-slate-900">
              3. Security Controls
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>
                HTTP security headers enforced: Content-Security-Policy,
                X-Frame-Options (DENY), X-Content-Type-Options (nosniff),
                Referrer-Policy, Permissions-Policy, and HSTS.
              </li>
              <li>
                Parameterized SQL queries and strict server-side input &amp;
                UUID validation.
              </li>
              <li>
                OWASP CSV formula-injection neutralization on exported CSV
                files.
              </li>
              <li>
                <code>Cache-Control: no-store</code> on API responses.
              </li>
            </ul>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-slate-900">
              4. Open-Source License (MIT)
            </h4>
            <p className="mt-1.5">
              Licensed under the MIT License (Copyright &copy; 2026
              VasuRachhadiya). Built with open-source packages: Next.js (MIT),
              React (MIT), Tailwind CSS (MIT), Lucide React (ISC), and SheetJS
              xlsx (Apache-2.0).
            </p>
          </section>
        </div>

        <div className="flex items-center justify-end border-t border-slate-200 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
