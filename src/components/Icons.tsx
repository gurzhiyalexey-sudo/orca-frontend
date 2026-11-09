import React from 'react';

export const iconPaths: Record<string, React.ReactNode> = {
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  back: <path d="M19 12H5m6 6-6-6 6-6" />,
  down: <path d="M12 5v14m-6-6 6 6 6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  cube: (
    <>
      <path d="m12 3 8 4.6v8.8L12 21l-8-4.6V7.6L12 3Zm-8 4.6 8 4.6 8-4.6M12 12.2V21" />
    </>
  ),
  slices: (
    <>
      <path d="m3 9 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 17l9 5 9-5" />
    </>
  ),
  sticks: <path d="M7 19V5m5 14V5m5 14V5" />,
  grater: (
    <>
      <path d="M8 5V3h8v2M6 5h12l3 15H3L6 5Zm3 4h.1m5.9 0h.1M8 13h.1m7.9 0h.1M7 17h.1m9.9 0h.1" />
    </>
  ),
  list: <path d="M8 5h12M8 12h12M8 19h12M4 5h.1M4 12h.1M4 19h.1" />,
  steps: (
    <>
      <path d="M10 5h10M10 12h10M10 19h10M4 3l1 1v3m-2 4h3l-3 3h3m-3 3h3l-1.3 1.5L6 20H3" />
    </>
  ),
};

interface IconProps {
  name: string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, className = 'icon' }) => {
  const content = iconPaths[name];
  if (!content) return null;
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {content}
    </svg>
  );
};

