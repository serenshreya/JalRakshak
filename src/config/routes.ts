export interface RouteMeta {
  path: string;
  label: string;
  title: string;
  description: string;
  priority: 'P0' | 'P1' | 'P2';
  group: 'primary' | 'more' | 'footer' | 'system';
  isOperatorRoute?: boolean;
}

export const APP_ROUTES: RouteMeta[] = [
  {
    path: '/',
    label: 'Home',
    title: 'JalRakshak — Intelligent Stormwater Drainage Diagnostics',
    description:
      'Active hydraulic diagnostics for stormwater drainage: distinguishing heavy rainfall, inlet grate blockage, and downstream pipe obstructions.',
    priority: 'P0',
    group: 'system',
  },
  {
    path: '/simulator',
    label: 'Simulator',
    title: 'Interactive Hydraulic Simulator — JalRakshak',
    description:
      'Interactive cross-section hydraulic simulator demonstrating normal flow, heavy rainfall, inlet blockage, underground blockage, and backwater.',
    priority: 'P0',
    group: 'primary',
    isOperatorRoute: true,
  },
  {
    path: '/how-it-works',
    label: 'How it works',
    title: 'How JalRakshak Works — AHDM & Architecture',
    description:
      'Step-by-step Active Hydraulic Diagnostic Mechanism, 5-tier system architecture, diagnostic state machine, and OSI layer mapping.',
    priority: 'P0',
    group: 'primary',
  },
  {
    path: '/dashboard',
    label: 'Dashboard',
    title: 'Live Drainage Dashboard — JalRakshak',
    description:
      'Real-time, simulated, and replayed chamber water levels, outlet discharge estimates, and explainable drain diagnostics.',
    priority: 'P0',
    group: 'primary',
    isOperatorRoute: true,
  },
  {
    path: '/alerts',
    label: 'Alerts',
    title: 'Maintenance Alerts — JalRakshak',
    description:
      'Drainage maintenance alert queue with overflow risk priority, status lifecycle tracking, and CSV export.',
    priority: 'P0',
    group: 'primary',
    isOperatorRoute: true,
  },
  {
    path: '/experiments',
    label: 'Experiments',
    title: 'Experiments & Validation — JalRakshak',
    description:
      'Experimental test matrix E01-E08 comparing passive water-level sensing against active hydraulic pulse diagnostics.',
    priority: 'P1',
    group: 'primary',
  },
  {
    path: '/problem',
    label: 'Problem',
    title: 'Problem & Vadodara Case Context — JalRakshak',
    description:
      'Why passive water-level sensors misclassify urban drain failures, with cited Vadodara desilting context.',
    priority: 'P1',
    group: 'more',
  },
  {
    path: '/map',
    label: 'Drain map',
    title: 'Drain Map — JalRakshak',
    description:
      'Geospatial view of demonstration drain nodes and open-data context layers with explicit attribution.',
    priority: 'P1',
    group: 'more',
    isOperatorRoute: true,
  },
  {
    path: '/open-data',
    label: 'Open data',
    title: 'Open Data & Context — JalRakshak',
    description:
      'Legally collected rainfall, terrain, and drainage context datasets with source URLs, licences, and retrieval timestamps.',
    priority: 'P1',
    group: 'more',
  },
  {
    path: '/build-and-cost',
    label: 'Build and cost',
    title: 'Build Guide & Prototype Cost — JalRakshak',
    description:
      'Estimated bill of materials in INR, model dimensions, expo table layout, wiring notes, and electronics safety cautions.',
    priority: 'P0',
    group: 'more',
  },
  {
    path: '/business',
    label: 'Business and impact',
    title: 'Business Model & Impact — JalRakshak',
    description:
      'Customer segments, pricing assumptions, SWOT, municipal deployment requirements, and UN SDG alignment.',
    priority: 'P1',
    group: 'more',
  },
  {
    path: '/judges',
    label: 'Judges mode',
    title: 'Judges Mode & Demo Script — JalRakshak',
    description:
      'Single-screen expo presenter flow, timed 2-3 minute demo script, Q&A bank, and real vs. future scope summary.',
    priority: 'P0',
    group: 'more',
  },
  {
    path: '/about',
    label: 'About',
    title: 'About — Aarogya Niriksha & JalRakshak',
    description:
      'Project background, engineering team principles, and honest boundary between working prototype and planned work.',
    priority: 'P1',
    group: 'more',
  },
  {
    path: '/login',
    label: 'Sign in',
    title: 'Operator Sign In',
    description: 'Sign in for municipal operators and system administrators.',
    priority: 'P0',
    group: 'system',
  },
  {
    path: '/admin',
    label: 'Admin',
    title: 'Admin Console',
    description: 'Device registry, calibration baselines, audit log, and data-source health.',
    priority: 'P2',
    group: 'system',
  },
  {
    path: '/privacy',
    label: 'Privacy Policy',
    title: 'Privacy Policy (Draft)',
    description:
      'Draft privacy notice detailing minimal data collection and DPDP Act 2023 awareness.',
    priority: 'P1',
    group: 'footer',
  },
  {
    path: '/terms',
    label: 'Terms',
    title: 'Terms of Use',
    description: 'Scope, simulation disclaimer, and acceptable use.',
    priority: 'P1',
    group: 'footer',
  },
  {
    path: '/feedback',
    label: 'Feedback',
    title: 'Feedback',
    description: 'Submit feedback or engineering notes on JalRakshak.',
    priority: 'P1',
    group: 'footer',
  },
  {
    path: '/faq',
    label: 'FAQ',
    title: 'Frequently Asked Questions — JalRakshak',
    description:
      'Answers on Active Hydraulic Diagnostic Mechanism, safety clearance checks, offline behaviour, and calibration.',
    priority: 'P1',
    group: 'footer',
  },
  {
    path: '/glossary',
    label: 'Glossary',
    title: 'Drainage & Hydraulic Glossary — JalRakshak',
    description:
      'Definitions of AHDM, backwater, tank-balance discharge, head differential, and grate clogging.',
    priority: 'P1',
    group: 'footer',
  },
  {
    path: '/references',
    label: 'References',
    title: 'Research & Patent Library — JalRakshak',
    description:
      'Verified peer-reviewed papers, preprints, and prior-art patents on stormwater and sewer monitoring.',
    priority: 'P1',
    group: 'footer',
  },
  {
    path: '/image-credits',
    label: 'Image credits',
    title: 'Image Credits & Open Licences — JalRakshak',
    description:
      'Verified Wikimedia Commons source URLs, authors, licences, and inspection dates for all illustrative field photographs.',
    priority: 'P1',
    group: 'footer',
  },
];

export const PRIMARY_NAV_ROUTES = APP_ROUTES.filter((r) => r.group === 'primary');
export const MORE_NAV_ROUTES = APP_ROUTES.filter((r) => r.group === 'more');
export const FOOTER_LEGAL_ROUTES = APP_ROUTES.filter((r) => r.group === 'footer');
export const OPERATOR_TAB_ROUTES = APP_ROUTES.filter((r) => r.isOperatorRoute);
