import React from 'react';

export const BrandLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 52 52" aria-hidden="true" className={className}>
    <rect width="52" height="52" rx="4" fill="#0b8a6f" />
    <path
      d="M12 9h28v10h-4c-1-3-2-4-5-4H22l10 11-11 11h11c3 0 4-1 5-5h4l-1 11H12v-4l12-13L12 13z"
      fill="#14211e"
    />
  </svg>
);

export const MathNavIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <circle cx="14" cy="6" r="2.6" />
    <path d="M14 2v1M12.8 8.4 6 25M15.2 8.4 22 25M8.6 18.5c3.4 2.4 7.4 2.4 10.8 0" />
  </svg>
);

export const PhysicsNavIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <circle cx="14" cy="14" r="1.8" fill="currentColor" />
    <ellipse cx="14" cy="14" rx="12" ry="4.8" />
    <ellipse cx="14" cy="14" rx="12" ry="4.8" transform="rotate(60 14 14)" />
    <ellipse cx="14" cy="14" rx="12" ry="4.8" transform="rotate(120 14 14)" />
  </svg>
);

export const SheetsNavIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M6 3h11l5 5v17H6zM17 3v5h5M10 13h8M10 17h8M10 21h5" />
  </svg>
);

export const TutorsNavIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <circle cx="10" cy="9" r="4" />
    <path d="M3 24c0-6 3-8.5 7-8.5s7 2.5 7 8.5M18 5.3a4 4 0 0 1 0 7.4M20 15.8c3 .8 5 3.2 5 8.2" />
  </svg>
);

export const CalculatorNavIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="5" y="3" width="18" height="22" rx="3" />
    <path d="M9 8h10v3H9zM9.5 16h.01M14 16h.01M18.5 16h.01M9.5 20.5h.01M14 20.5h.01M18.5 20.5h.01" />
  </svg>
);

export const MathBridgeHeroSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 520 380" aria-hidden="true" className={className}>
    <circle cx="370" cy="150" r="74" fill="#ffe6ea" />
    <g stroke="#2342a8" strokeWidth="3">
      <path d="M50 248.4V300" />
      <path d="M80 203.8V300" />
      <path d="M110 165.9V300" />
      <path d="M140 135.0V300" />
      <path d="M170 110.9V300" />
      <path d="M200 93.8V300" />
      <path d="M230 83.4V300" />
      <path d="M260 80.0V300" />
      <path d="M290 83.4V300" />
      <path d="M320 93.8V300" />
      <path d="M350 110.9V300" />
      <path d="M380 135.0V300" />
      <path d="M410 165.9V300" />
      <path d="M440 203.8V300" />
      <path d="M470 248.4V300" />
    </g>
    <path d="M20 300Q260 -140 500 300" fill="none" stroke="#2342a8" strokeWidth="12" />
    <path d="M0 300h520v16H0z" fill="#2342a8" />
    <path d="M0 316h520v7H0z" fill="#182f80" />
    <path d="M8 323h26v44H8zM486 323h26v44h-26z" fill="#182f80" />
    <path d="M60 352h90M210 366h120M380 350h80" stroke="#e9effe" strokeWidth="5" strokeLinecap="round" />
    <circle cx="260" cy="80" r="17" fill="#14211e" />
  </svg>
);

export const PhysicsOrbitHeroSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 520 380" aria-hidden="true" className={className}>
    <defs>
      <clipPath id="earth-clip-hero">
        <circle cx="260" cy="190" r="100" />
      </clipPath>
    </defs>
    <g transform="rotate(-17 260 190)" fill="none" stroke="#2a1250" strokeWidth="5">
      <path d="M50 190a210 66 0 0 1 420 0" />
    </g>
    <circle cx="260" cy="190" r="100" fill="#8ea6ea" />
    <g clipPath="url(#earth-clip-hero)">
      <g fill="#a9e0bd">
        <ellipse cx="205" cy="150" rx="54" ry="32" />
        <ellipse cx="300" cy="150" rx="40" ry="24" />
        <ellipse cx="315" cy="215" rx="36" ry="46" />
        <ellipse cx="215" cy="215" rx="24" ry="36" />
      </g>
      <path d="M360 90v200H200c90 0 140-90 90-200z" fill="#2a1250" opacity=".45" />
    </g>
    <g transform="rotate(-17 260 190)" fill="none" stroke="#2a1250" strokeWidth="5">
      <path d="M470 190a210 66 0 0 1-420 0" />
      <circle cx="330" cy="252" r="17" fill="#14211e" stroke="none" />
      <path d="M330 252l82-15" stroke="#c8510f" />
      <path d="M432 233l-24-10 4 25z" fill="#c8510f" stroke="none" />
    </g>
  </svg>
);
