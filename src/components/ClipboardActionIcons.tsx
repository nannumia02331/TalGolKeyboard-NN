import React from 'react';

interface IconProps {
  className?: string;
}

export const ClipSelPasteIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-sel-bg" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#06B6D4" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="13" height="17" rx="3" fill="url(#cp-sel-bg)" />
    <rect x="7" y="2.2" width="7" height="3.6" rx="1.4" fill="#FDE047" stroke="#0F172A" strokeWidth="0.6" />
    <path d="M7.5 9.5h6M7.5 13h4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="17.5" cy="17" r="4.6" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.3" />
    <path d="M15.4 17.1l1.4 1.5 2.8-3" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ClipAllPasteIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-all-back" x1="2" y1="2" x2="18" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#EC4899" />
      </linearGradient>
      <linearGradient id="cp-all-front" x1="6" y1="5" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="12" height="14" rx="2.6" fill="url(#cp-all-back)" />
    <rect x="7" y="6.5" width="13.5" height="14.5" rx="2.8" fill="url(#cp-all-front)" stroke="#FFFFFF" strokeWidth="1.1" />
    <path d="M10.5 11.2h6.5M10.5 14.5h6.5M10.5 17.6h4" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="19" cy="6.2" r="3" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="1" />
    <path d="M19 4.8v2.8M17.6 6.2h2.8" stroke="#064E3B" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const ClipDeleteAfterPasteIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-dap-doc" x1="3" y1="2" x2="16" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
      <linearGradient id="cp-dap-bin" x1="12" y1="11" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#E11D48" />
      </linearGradient>
    </defs>
    <rect x="3.5" y="3.5" width="12" height="15" rx="2.6" fill="url(#cp-dap-doc)" />
    <path d="M6.5 8h6M6.5 11.2h4.2" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="17.2" cy="16.8" r="5" fill="url(#cp-dap-bin)" stroke="#FFFFFF" strokeWidth="1.2" />
    <path d="M15.2 14.8l4 4M19.2 14.8l-4 4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ClipEnterAfterPasteIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-enter-bg" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="55%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#EF4444" />
      </linearGradient>
    </defs>
    <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill="url(#cp-enter-bg)" />
    <path
      d="M17.2 8.2v4.3a2 2 0 01-2 2H7.2"
      stroke="#FFFFFF"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.4 11.3L7 14.5l3.4 3.2"
      stroke="#FEF08A"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ClipSpaceAfterPasteIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-space-bg" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0EA5E9" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
    </defs>
    <rect x="2" y="5" width="20" height="14" rx="4" fill="url(#cp-space-bg)" />
    <path
      d="M5.5 11.5v3a1.5 1.5 0 001.5 1.5h10a1.5 1.5 0 001.5-1.5v-3"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M9 9h6" stroke="#7DD3FC" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const ClipDeleteIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-del-body" x1="5" y1="7" x2="19" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#DC2626" />
      </linearGradient>
    </defs>
    <rect x="4" y="5" width="16" height="3" rx="1.5" fill="#F43F5E" />
    <path d="M9 5V3.8A1.3 1.3 0 0110.3 2.5h3.4A1.3 1.3 0 0115 3.8V5" stroke="#FDA4AF" strokeWidth="1.8" />
    <path d="M6.2 8h11.6l-1 11.2a2.2 2.2 0 01-2.2 2H9.4a2.2 2.2 0 01-2.2-2L6.2 8z" fill="url(#cp-del-body)" />
    <path d="M10 11.2v6.4M14 11.2v6.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ClipUndoIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-undo-bg" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A78BFA" />
        <stop offset="100%" stopColor="#6D28D9" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9.8" fill="url(#cp-undo-bg)" />
    <path
      d="M9.5 7.5L5.8 11l3.7 3.5"
      stroke="#FEF08A"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.4 11h7.1a4.2 4.2 0 010 8.4H11"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const ClipRedoIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-redo-bg" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2DD4BF" />
        <stop offset="100%" stopColor="#0D9488" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9.8" fill="url(#cp-redo-bg)" />
    <path
      d="M14.5 7.5l3.7 3.5-3.7 3.5"
      stroke="#FEF08A"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.6 11h-7.1a4.2 4.2 0 000 8.4H13"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const ClipBackupIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-bk-folder" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <path
      d="M3 6.8A2.5 2.5 0 015.5 4.3h4.2l2 2.2h6.8A2.5 2.5 0 0121 9v8.5a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5V6.8z"
      fill="url(#cp-bk-folder)"
    />
    <path d="M12 16.5V10.2" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M9.2 12.8L12 10l2.8 2.8" stroke="#FDE047" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ClipImportIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-imp-folder" x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor="#A855F7" />
      </linearGradient>
    </defs>
    <path
      d="M3 6.8A2.5 2.5 0 015.5 4.3h4.2l2 2.2h6.8A2.5 2.5 0 0121 9v8.5a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5V6.8z"
      fill="url(#cp-imp-folder)"
    />
    <path d="M12 9.8v6.3" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M9.2 13.5l2.8 2.8 2.8-2.8" stroke="#7DD3FC" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ClipClearIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cp-clr-head" x1="3" y1="10" x2="18" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDBA74" />
        <stop offset="50%" stopColor="#F97316" />
        <stop offset="100%" stopColor="#EC4899" />
      </linearGradient>
    </defs>
    <path d="M17.5 3.2l-5.8 7.6" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M8.8 9.2l7.6 5.2-3.4 6.2a1.8 1.8 0 01-2.5.6l-6.6-4.5a1.8 1.8 0 01-.5-2.6l5.4-4.9z"
      fill="url(#cp-clr-head)"
    />
    <path d="M7.5 14.5l-1.8 2.6M10.8 16.6l-1.6 2.5" stroke="#FFFBEB" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M19.2 9.2l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8.8-1.6z" fill="#67E8F9" />
    <circle cx="6.2" cy="6.2" r="1.4" fill="#F472B6" />
  </svg>
);
