import type { SVGProps } from 'react';

export type IconName =
  | 'sensor'
  | 'pump'
  | 'servo'
  | 'grate'
  | 'pipe'
  | 'chamber'
  | 'tank'
  | 'debris'
  | 'alert'
  | 'wrench'
  | 'clock'
  | 'signal'
  | 'offline'
  | 'data-source'
  | 'download'
  | 'filter'
  | 'search'
  | 'sun'
  | 'moon'
  | 'menu'
  | 'close'
  | 'check'
  | 'arrow-right'
  | 'chevron-down';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

const PATHS: Record<IconName, JSX.Element> = {
  sensor: (
    <>
      <rect x="6" y="3" width="12" height="5" rx="1" />
      <circle cx="9.5" cy="5.5" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="5.5" r="0.8" fill="currentColor" stroke="none" />
      <path d="M9 11c1.8 1.4 4.2 1.4 6 0" />
      <path d="M7 15c3 2.3 7 2.3 10 0" />
      <path d="M5 19c4.2 3 9.8 3 14 0" />
    </>
  ),
  pump: (
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 7v10M7 12h10" />
      <path d="M3 12h4M17 12h4M12 3v4" />
    </>
  ),
  servo: (
    <>
      <rect x="4" y="8" width="12" height="10" rx="1" />
      <circle cx="12" cy="13" r="2.2" />
      <path d="M12 13l7-5" />
      <path d="M17 5h3v3" />
    </>
  ),
  grate: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M7.5 5v14M12 5v14M16.5 5v14M3 12h18" />
    </>
  ),
  pipe: (
    <>
      <path d="M3 8h18M3 16h18" />
      <path d="M5 6v12M19 6v12" />
      <path d="M9 12h6m-2-2l2 2-2 2" />
    </>
  ),
  chamber: (
    <>
      <path d="M5 4v16h14V4" />
      <path d="M5 13c2.3-1 4.7 1 7 0s4.7 1 7 0" />
      <path d="M3 4h4M17 4h4" />
    </>
  ),
  tank: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="1" />
      <path d="M4 14h16" />
      <path d="M8 9h2M8 11.5h2M8 17h8" />
    </>
  ),
  debris: (
    <>
      <polygon points="5,18 8,11 13,13 15,8 19,18" />
      <circle cx="9" cy="16" r="0.8" fill="currentColor" stroke="none" />
      <path d="M4 18h16" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3L2.5 20h19L12 3z" />
      <path d="M12 9v5" />
      <circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  wrench: (
    <>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.2-2.2 2.5-3.1z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  signal: (
    <>
      <path d="M5 19v-3M9.5 19v-6M14 19v-9M18.5 19V6" />
    </>
  ),
  offline: (
    <>
      <path d="M4 4l16 16" />
      <path d="M8.5 16.5a5 5 0 0 1 6.7-.3M5.5 13.5a9.5 9.5 0 0 1 5.2-2.4M15.8 11.7a9.5 9.5 0 0 1 2.7 1.8" />
      <circle cx="12" cy="19.5" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  'data-source': (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.5" />
      <path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6" />
      <path d="M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" />
      <path d="M4 19h16" />
    </>
  ),
  filter: (
    <>
      <path d="M3 5h18l-7 8v6l-4-2v-4L3 5z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.2 16.2L21 21" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: (
    <>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6L6 18" />
    </>
  ),
  check: (
    <>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </>
  ),
  'arrow-right': (
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  ),
  'chevron-down': (
    <>
      <path d="M6 9l6 6 6-6" />
    </>
  ),
};

export function Icon({ name, size = 20, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
