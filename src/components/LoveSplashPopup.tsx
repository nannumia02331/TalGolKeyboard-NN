import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface LoveSplashPopupProps {
  durationMs?: number;
  onClose: () => void;
}

const FLOATING_HEARTS = [
  { left: '8%', size: 14, delay: '0s', duration: '5.6s', opacity: 0.58, drift: '12px' },
  { left: '19%', size: 10, delay: '1.1s', duration: '6.2s', opacity: 0.45, drift: '-10px' },
  { left: '31%', size: 16, delay: '0.4s', duration: '5.2s', opacity: 0.5, drift: '14px' },
  { left: '44%', size: 11, delay: '2.0s', duration: '6.4s', opacity: 0.42, drift: '-8px' },
  { left: '58%', size: 15, delay: '0.8s', duration: '5.4s', opacity: 0.56, drift: '10px' },
  { left: '70%', size: 11, delay: '1.7s', duration: '6.0s', opacity: 0.46, drift: '-12px' },
  { left: '82%', size: 16, delay: '0.2s', duration: '5.8s', opacity: 0.6, drift: '11px' },
  { left: '91%', size: 12, delay: '1.4s', duration: '6.3s', opacity: 0.48, drift: '-9px' },
  { left: '14%', size: 18, delay: '2.6s', duration: '6.8s', opacity: 0.36, drift: '16px' },
  { left: '76%', size: 19, delay: '2.9s', duration: '6.6s', opacity: 0.35, drift: '-15px' },
];

const HeartSvg: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-4 h-4',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 24 24" fill={color} className={className} aria-hidden="true">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const SparkleSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
  </svg>
);

export const LoveSplashPopup: React.FC<LoveSplashPopupProps> = ({
  durationMs = 10000,
  onClose,
}) => {
  const [closing, setClosing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(durationMs / 1000));

  useEffect(() => {
    const startAt = Date.now();
    const fadeLeadMs = 360;

    const tick = window.setInterval(() => {
      const remainingMs = Math.max(0, durationMs - (Date.now() - startAt));
      setSecondsLeft(Math.ceil(remainingMs / 1000));
    }, 200);

    const fadeTimer = window.setTimeout(() => {
      setClosing(true);
    }, Math.max(0, durationMs - fadeLeadMs));

    const closeTimer = window.setTimeout(() => {
      onClose();
    }, durationMs);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [durationMs, onClose]);

  const handleDismiss = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => onClose(), 280);
  };

  return (
    <div
      data-testid="love-splash-popup"
      role="dialog"
      aria-modal="true"
      aria-label="Suborna, this is only for you"
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-5 backdrop-blur-[7px] ${
        closing ? 'talgol-love-backdrop-out' : 'talgol-love-backdrop-in'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(244, 63, 94, 0.34) 0%, rgba(131, 24, 67, 0.42) 38%, rgba(15, 23, 42, 0.78) 100%)',
      }}
    >
      {/* Ambient floating hearts behind the card */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {FLOATING_HEARTS.map((h, i) => (
          <span
            key={i}
            className="talgol-love-float-heart absolute bottom-[-24px] text-rose-300 drop-shadow-[0_0_8px_rgba(251,113,133,0.7)]"
            style={{
              left: h.left,
              width: `${h.size}px`,
              height: `${h.size}px`,
              opacity: h.opacity,
              animationDelay: h.delay,
              animationDuration: h.duration,
              ['--love-drift' as string]: h.drift,
            }}
          >
            <HeartSvg className="w-full h-full" />
          </span>
        ))}
      </div>

      {/* Main romantic glass card */}
      <div
        className={`relative w-full max-w-[356px] overflow-hidden rounded-[30px] border border-rose-200/65 px-7 pt-8 pb-6 text-center shadow-[0_28px_70px_-14px_rgba(190,24,93,0.6),0_0_0_1px_rgba(255,255,255,0.22)_inset] ${
          closing ? 'talgol-love-card-out' : 'talgol-love-card-in'
        }`}
        style={{
          background:
            'linear-gradient(155deg, rgba(136, 19, 55, 0.90) 0%, rgba(157, 23, 77, 0.86) 44%, rgba(76, 29, 149, 0.90) 100%)',
        }}
      >
        {/* Subtle satin sheen */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(254,205,211,0.9) 0%, transparent 72%)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-100/80 to-transparent" />

        {/* Subtle close button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close message"
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-rose-50/90 flex items-center justify-center transition-colors active:scale-95"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Centerpiece beating crystal heart */}
        <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
          <span className="talgol-love-halo absolute inset-0 rounded-full border border-rose-200/45 bg-rose-400/20" />
          <span className="talgol-love-halo-delayed absolute inset-2 rounded-full border border-pink-200/40 bg-pink-300/15" />

          <SparkleSvg className="talgol-love-sparkle absolute -top-1 left-2 w-4 h-4 text-amber-200 drop-shadow-[0_0_6px_rgba(253,230,138,0.9)]" />
          <SparkleSvg className="talgol-love-sparkle absolute top-3 -right-1 w-3.5 h-3.5 text-rose-100 [animation-delay:0.8s]" />
          <SparkleSvg className="talgol-love-sparkle absolute bottom-1 left-0 w-3 h-3 text-pink-200 [animation-delay:1.4s]" />

          <div className="talgol-love-heartbeat relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-600 shadow-[0_10px_28px_rgba(244,63,94,0.65),inset_0_2px_4px_rgba(255,255,255,0.55)]">
            <svg viewBox="0 0 24 24" className="w-9 h-9 drop-shadow-[0_2px_6px_rgba(136,19,55,0.45)]" aria-hidden="true">
              <defs>
                <linearGradient id="talgolLoveHeartGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFF1F2" />
                  <stop offset="55%" stopColor="#FECDD3" />
                  <stop offset="100%" stopColor="#FDA4AF" />
                </linearGradient>
              </defs>
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="url(#talgolLoveHeartGrad)"
              />
              <path
                d="M7.6 6.2c-1.5 0-2.6 1.15-2.6 2.65"
                stroke="#FFFFFF"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
                opacity="0.85"
              />
            </svg>
          </div>
        </div>

        {/* Message headline */}
        <h2
          className="relative text-balance text-[28px] sm:text-[31px] leading-[1.22] font-semibold italic tracking-[0.01em] text-transparent bg-clip-text bg-gradient-to-b from-white via-rose-50 to-rose-200 drop-shadow-[0_2px_10px_rgba(136,19,55,0.45)]"
          style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }}
        >
          Suborna, this is only for you
        </h2>

        {/* Delicate heart divider */}
        <div className="mt-5 mb-5 flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-rose-200/75" />
          <HeartSvg className="w-3.5 h-3.5 text-rose-200 drop-shadow-[0_0_6px_rgba(254,205,211,0.85)]" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-rose-200/75" />
        </div>

        {/* 10s countdown progress bar */}
        <div className="space-y-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="talgol-love-progress h-full origin-left rounded-full bg-gradient-to-r from-rose-200 via-pink-300 to-amber-200 shadow-[0_0_10px_rgba(254,205,211,0.75)]"
              style={{ animationDuration: `${durationMs}ms` }}
            />
          </div>
          <p className="text-[11px] font-medium tracking-wider text-rose-100/80 font-mono-tabular">
            {secondsLeft}s
          </p>
        </div>
      </div>
    </div>
  );
};
