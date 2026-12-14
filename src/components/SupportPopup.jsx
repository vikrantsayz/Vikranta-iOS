export default function SupportPopup({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06040d]/65 px-5 backdrop-blur-lg"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[360px] overflow-hidden rounded-[28px] border border-[#c084fc]/50 bg-gradient-to-b from-[#150d26]/95 via-[#0b0913]/98 to-[#1a0e2e]/95 px-6 py-8 text-center shadow-[0_24px_60px_-12px_rgba(147,51,234,0.45)]"
      >
        {/* Subtle corner glow */}
        <div className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full bg-[#9333ea]/30 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-44 w-44 rounded-full bg-[#7c3aed]/25 blur-2xl" />

        <div className="relative z-10 flex flex-col items-center">
          <span className="rounded-full border border-[#34d399]/35 bg-[#059669]/15 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#34d399]">
            SUPPORT VIKRANTA
          </span>

          {/* Circular DP + Saturn Orbital Ring */}
          <div className="relative mt-5 flex h-28 w-40 items-center justify-center">
            <svg viewBox="0 0 180 120" className="pointer-events-none absolute inset-0 h-full w-full">
              <ellipse
                cx="90"
                cy="60"
                rx="78"
                ry="22"
                fill="none"
                stroke="#e879f9"
                strokeOpacity="0.7"
                strokeWidth="2"
                transform="rotate(-18 90 60)"
              />
            </svg>
            <div className="relative h-24 w-24 rounded-full bg-gradient-to-tr from-[#e879f9] to-[#7c3aed] p-[3px] shadow-[0_0_24px_rgba(168,85,247,0.55)]">
              <img
                src="/oreao_dp.jpg"
                alt="Vikrant Sayz"
                className="h-full w-full rounded-full border-2 border-[#140e22] object-cover"
              />
            </div>
          </div>

          <h2 className="mt-3 font-serif text-3xl font-bold italic tracking-tight text-white">
            Vikrant Sayz
          </h2>

          {/* Center sparkle divider */}
          <div className="my-3 flex w-4/5 items-center gap-2">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#9333ea]/80" />
            <span className="text-xs text-[#c084fc]">✦</span>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#9333ea]/80" />
          </div>

          <p className="text-[15px] font-medium text-[#f3f4f6]">Thanks for using Vikranta!</p>
          <p className="mt-1 text-xs text-[#a7a3b8]">
            Follow on <span className="font-semibold text-[#c084fc]">Instagram</span> for new
            releases &amp; updates.
          </p>

          <div className="mt-6 w-full space-y-3">
            <a
              href="https://www.instagram.com/vikrant.sayz/"
              target="_blank"
              rel="noreferrer"
              onClick={onClose}
              className="flex h-12 w-full items-center rounded-full border border-white/25 bg-gradient-to-r from-[#e040fb] via-[#a855f7] to-[#7c3aed] px-5 text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(217,70,239,0.55)]"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current">
                <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
              </svg>
              <span className="mx-3 h-5 w-[1px] bg-white/40" />
              <span className="flex-1 text-left">Follow on Instagram</span>
              <span>→</span>
            </a>

            <a
              href="https://github.com/vikrantsayz"
              target="_blank"
              rel="noreferrer"
              className="flex h-12 w-full items-center rounded-full border border-[#8b5cf6]/55 bg-[#14111f] px-5 text-sm font-medium text-[#f3f4f6]"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
              </svg>
              <span className="mx-3 h-5 w-[1px] bg-white/25" />
              <span className="flex-1 text-left">Visit GitHub</span>
              <span className="text-[#c4b5fd]">→</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="w-full pt-2 text-xs font-medium text-[#9ca3af] hover:text-white"
            >
              Continue to Vikranta →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
