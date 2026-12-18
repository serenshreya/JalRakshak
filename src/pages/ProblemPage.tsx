import { Link } from 'react-router-dom';
import {
  IMAGE_CREDITS,
  PrototypePhotoPlaceholder,
  ResponsivePhoto,
} from '../components/MediaFigures';
import './Pages.css';

export function ProblemPage() {
  return (
    <div className="container">
      <div className="eyebrow">Urban Drainage & Public Health Context</div>
      <h1>Problem & Vadodara Case Context</h1>
      <p>
        Stormwater drains across growing Indian cities face recurring clogging from single-use
        plastics, leaf litter, construction silt, and solid waste. When drains block unseen, even
        moderate monsoon spells cause localized road waterlogging.
      </p>

      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Why passive water-level sensing is not enough</h2>
        <p>
          Conventional low-cost flood sensors monitor a single water depth inside a manhole or
          chamber. That single measurement cannot separate three distinct operational situations:
        </p>
        <ol style={{ marginBottom: 0 }}>
          <li>
            <strong>Heavy rainfall (clear drain):</strong> Capacity is temporarily full, but flow
            moves cleanly—no desilting crew dispatch needed.
          </li>
          <li>
            <strong>Surface grate / inlet blockage:</strong> Litter blocks the road grate, flooding
            the street while the underground pipe remains largely empty.
          </li>
          <li>
            <strong>Underground / downstream blockage:</strong> Water enters the chamber but cannot
            exit downstream, building head toward road overflow.
          </li>
        </ol>
      </section>

      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Vadodara Local Context (Cited Public Sources Only)</h2>
        <ul>
          <li>
            <strong>Pre-monsoon stormwater desilting (Feb 2025):</strong> According to a{' '}
            <em>Times of India</em> (Vadodara) report from February 2025, Vadodara Municipal
            Corporation (VMC) and Vadodara Urban Development Authority (VUDA) took up joint
            clearing, deepening, and widening of major stormwater drains—including the stretch from{' '}
            <strong>Ajwa crossroads towards Sikandarpura</strong>—to mitigate recurring eastern
            Vadodara waterlogging from peripheral runoff.{' '}
            <span className="badge">Link-only news reference (no copied text)</span>
          </li>
          <li>
            <strong>Public health & stagnant water link (WHO / MoHFW / NVBDCP):</strong> World
            Health Organization WASH guidance and India&apos;s National Vector Borne Disease Control
            Programme (NVBDCP / MoHFW) identify post-flood stagnant water pools and sewage
            cross-contamination as primary drivers of mosquito-borne outbreaks (such as dengue and
            malaria) and waterborne illnesses (such as cholera, acute diarrheal disease, and
            leptospirosis).{' '}
            <span className="badge badge--info">
              Cited public-health guidance (no invented stats)
            </span>
          </li>
        </ul>
      </section>

      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Field Context Gallery (Open-Licensed Photographs)</h2>
        <p style={{ color: 'var(--color-ink-muted)' }}>
          All photographs below are self-hosted AVIF/WebP derivatives of verified Wikimedia Commons
          files, provided strictly as urban context—never as JalRakshak sensor evidence. Full
          licensing details are listed on <Link to="/image-credits">Image credits</Link>.
        </p>
        <div className="two-col" style={{ marginBottom: 'var(--space-4)' }}>
          {IMAGE_CREDITS.map((entry) => (
            <ResponsivePhoto key={entry.id} entry={entry} />
          ))}
        </div>
        <PrototypePhotoPlaceholder
          title="Benchtop Grate & Pipe Blockage Demonstration Rig"
          description="Reserved for original photographs of our assembled 90 x 45 cm road-grate model, 36 mm transparent pipe obstructions, and ESP32 sensor mount."
        />
      </section>

      <section className="panel">
        <h2>Indian Stormwater Design Manuals (External Links)</h2>
        <ul>
          <li>
            <a href="https://cpheeo.gov.in/" target="_blank" rel="noreferrer">
              CPHEEO — Ministry of Housing and Urban Affairs (MoHUA)
            </a>
            : Official Indian manuals on sewerage, storm-water drainage design, and urban flood
            mitigation.
          </li>
          <li>
            <a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer">
              India Meteorological Department (IMD)
            </a>
            : Official rainfall bulletins and weather warnings (linked directly per IMD terms).
          </li>
        </ul>
        <Link to="/simulator" className="btn btn--primary">
          Explore failure modes in the Simulator
        </Link>
      </section>
    </div>
  );
}
