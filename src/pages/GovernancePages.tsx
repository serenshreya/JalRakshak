import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { IMAGE_CREDITS } from '../components/MediaFigures';
import { BRAND } from '../config/brand';
import vettedSeed from '../data/vetted_sources_seed.json';

export function AboutPage() {
  return (
    <div className="container">
      <div className="eyebrow">Project Background</div>
      <h1>About {BRAND.moduleName}</h1>
      <p>
        <strong>{BRAND.moduleName}</strong> ({BRAND.moduleTagline}) is an intelligent
        self-diagnosing stormwater drainage project hosted under <strong>{BRAND.siteName}</strong>,
        developed for the Tech Expo under the themes <em>Young Innovators for Viksit Bharat</em> and{' '}
        <em>Green Tech & Sustainable Futures</em> in {BRAND.locationContext}.
      </p>
      <p>
        Our engineering standard prioritizes honesty over hype: every software simulation,
        uncalibrated threshold, cost estimate, and illustrative demo node is explicitly marked.
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <Link to="/judges" className="btn btn--primary">
          Judges Mode
        </Link>
        <Link to="/references" className="btn btn--secondary">
          Research & Patent Prior Art
        </Link>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container">
      <div className="eyebrow">Governance · Draft Flagged for Legal Review</div>
      <h1>Privacy Policy (Draft)</h1>
      <p>
        <strong>Notice:</strong> This is an engineering draft privacy notice prepared with awareness
        of India&apos;s Digital Personal Data Protection Act, 2023 (DPDP Act) principles (data
        minimization and purpose limitation) and is flagged for formal legal review before public
        production deployment.
      </p>
      <ul>
        <li>
          <strong>Public visitors:</strong> No account, cookies, or third-party analytics trackers
          are required to browse public pages or run the simulator.
        </li>
        <li>
          <strong>Authenticated operators/admins:</strong> Only account email, Argon2id password
          hash, role, and revocable session token hashes are stored. IP addresses in the security
          audit log are stored solely as salted HMAC-SHA256 hashes (<code>ip_hash</code>).
        </li>
        <li>
          <strong>Feedback form:</strong> Stores your submitted message and optional contact field
          if you choose to provide one.
        </li>
      </ul>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container">
      <div className="eyebrow">Governance</div>
      <h1>Terms of Use</h1>
      <p>
        JalRakshak is an academic and technical demonstration prototype. Software simulator outputs,
        illustrative map pins, and uncalibrated default thresholds are provided for educational and
        evaluation purposes only and must not be relied upon as life-safety flood warnings.
      </p>
    </div>
  );
}

export function FeedbackPage() {
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);
    if (message.trim().length < 4) {
      setError('Please enter at least 4 characters.');
      return;
    }
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000';
    try {
      const res = await fetch(`${base}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message.trim(),
          contact_optional: contact.trim() || null,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setMessage('');
      setContact('');
      setStatus('Thank you—your engineering feedback was recorded.');
    } catch {
      setError('Backend API is offline; start FastAPI to persist feedback submissions.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="panel">
        <div className="eyebrow">Community & Judge Notes</div>
        <h1>Feedback</h1>
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="mono" style={{ fontSize: 'var(--text-xs)' }}>
              Message *
            </span>
            <textarea
              required
              minLength={4}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{
                padding: 10,
                borderRadius: 4,
                border: '1px solid var(--color-border-strong)',
              }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="mono" style={{ fontSize: 'var(--text-xs)' }}>
              Optional email or handle
            </span>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={{
                minHeight: 44,
                padding: '0 10px',
                borderRadius: 4,
                border: '1px solid var(--color-border-strong)',
              }}
            />
          </label>
          {error && (
            <div role="alert" style={{ color: 'var(--color-red)', fontSize: 'var(--text-sm)' }}>
              {error}
            </div>
          )}
          {status && (
            <div role="status" style={{ color: 'var(--color-ok)', fontWeight: 600 }}>
              {status}
            </div>
          )}
          <button type="submit" className="btn btn--primary">
            Submit feedback
          </button>
        </form>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: 'How does JalRakshak tell heavy rainfall apart from a blocked underground pipe?',
    a: 'During heavy rainfall in a clear drain, both upstream and downstream chambers rise together, tank-balance discharge climbs, and a 100 ml AHDM pulse recovers rapidly. During an underground blockage, upstream stays high while downstream drops and pulse recovery stalls.',
  },
  {
    q: 'Is the 100 ml pulse safe if the drain is already nearly full?',
    a: 'The ESP32 runs a local overflow safety check before moving the SG90 servo: if upstream water exceeds 10.5 cm (unsafe clearance), the pulse is skipped and a HIGH-risk alert is raised immediately.',
  },
  {
    q: 'What happens if Wi-Fi or the internet drops?',
    a: 'Expo Mode runs offline over a local hotspot. Even without Wi-Fi, the ESP32 enforces safety checks, drives local LEDs/buzzer, and queues up to 60 readings in an offline ring buffer.',
  },
  {
    q: 'Are the classification accuracy numbers verified yet?',
    a: 'No—accuracy is marked "Not yet measured" until physical benchtop experiments E01–E08 (at least 5 runs each) are completed and logged.',
  },
];

export function FaqPage() {
  return (
    <div className="container">
      <div className="eyebrow">Frequently Asked Questions</div>
      <h1>Stormwater Monitoring & AHDM FAQ</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {FAQS.map((item) => (
          <details key={item.q} className="panel" open>
            <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{item.q}</summary>
            <p style={{ marginTop: 'var(--space-3)', marginBottom: 0 }}>{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function GlossaryPage() {
  const terms = [
    [
      'AHDM',
      'Active Hydraulic Diagnostic Mechanism: controlled ~100 ml fluid pulse used to measure recovery dynamics.',
    ],
    [
      'Backwater',
      'Elevated downstream tailwater pushing back into the local drainage chamber without local pipe clogging.',
    ],
    [
      'Discharge (Q_out)',
      'Volumetric outflow estimated via collection-tank level change: A_tank · (dh/dt) + Q_pump.',
    ],
    [
      'Grate / Inlet Blockage',
      'Surface debris obstructing road runoff from entering the upstream catch-basin chamber.',
    ],
    [
      'Head Differential (Δh)',
      'Water level difference between upstream and downstream chambers (h_up − h_down).',
    ],
  ];
  return (
    <div className="container">
      <div className="eyebrow">Technical Reference</div>
      <h1>Drainage & Hydraulic Glossary</h1>
      <dl className="panel">
        {terms.map(([term, defn]) => (
          <div key={term} style={{ marginBottom: 'var(--space-4)' }}>
            <dt className="mono" style={{ fontWeight: 700 }}>
              {term}
            </dt>
            <dd style={{ marginLeft: 0, marginTop: 4 }}>{defn}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ReferencesPage() {
  return (
    <div className="container">
      <div className="eyebrow">Literature & Prior Art (Metadata Only)</div>
      <h1>Verified Research & Patent Library</h1>
      <p>
        Metadata and relevance notes verified on {vettedSeed._meta.verified_on}. JalRakshak does not
        claim IoT level monitoring is novel; existing patents and papers are cited transparently.
      </p>

      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Peer-Reviewed Papers & Preprints</h2>
        <ul>
          {vettedSeed.papers_verified.map((p) => (
            <li key={p.title} style={{ marginBottom: 'var(--space-3)' }}>
              <strong>{p.title}</strong> — {p.authors} ({p.venue}).{' '}
              {'doi' in p && p.doi ? (
                <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer">
                  DOI: {p.doi}
                </a>
              ) : 'url' in p && p.url ? (
                <a href={p.url} target="_blank" rel="noreferrer">
                  Source link
                </a>
              ) : null}
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-ink-muted)' }}>
                Relevance: {p.relevance}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>Granted Patents (Prior Art)</h2>
        <ul>
          {vettedSeed.patents_verified_prior_art.map((pat) => (
            <li key={pat.number} style={{ marginBottom: 'var(--space-3)' }}>
              <strong className="mono">{pat.number}</strong> — {pat.title}: {pat.summary}{' '}
              <em>({pat.use})</em>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ImageCreditsPage() {
  return (
    <div className="container">
      <div className="eyebrow">Open-Licence Asset Provenance</div>
      <h1>Image Credits & Media Policy</h1>
      <p>
        Every photograph on this website is stored locally under <code>/assets-src/images</code> and
        compiled into self-hosted responsive AVIF/WebP sets in <code>/public/images</code> (zero
        external hotlinking, zero Google Images, zero news-site photos, and zero AI-generated
        people). All external photographs carry the caption{' '}
        <strong>&ldquo;Illustrative photo, not our data.&rdquo;</strong>
      </p>

      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Openly Licensed Photographs (Wikimedia Commons)</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Image credits table">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Preview</th>
                <th scope="col">Scene & Caption</th>
                <th scope="col">Author</th>
                <th scope="col">Licence</th>
                <th scope="col">Source & Date Checked</th>
              </tr>
            </thead>
            <tbody>
              {IMAGE_CREDITS.map((img) => (
                <tr key={img.id}>
                  <td style={{ width: '140px' }}>
                    <picture>
                      <source type="image/avif" srcSet={`/images/${img.id}-480w.avif`} />
                      <source type="image/webp" srcSet={`/images/${img.id}-480w.webp`} />
                      <img
                        src={`/images/${img.id}-480w.webp`}
                        alt={img.alt}
                        width={img.width}
                        height={img.height}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: '120px',
                          height: 'auto',
                          display: 'block',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      />
                    </picture>
                  </td>
                  <td>
                    <strong>{img.title}</strong>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-ink-muted)' }}>
                      Illustrative photo, not our data. Used on:{' '}
                      {img.usedOn.map((u, idx) => (
                        <span key={u}>
                          {idx > 0 ? ', ' : ''}
                          <Link to={u}>{u}</Link>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{img.author}</td>
                  <td>
                    <a href={img.licenseUrl} target="_blank" rel="noreferrer">
                      {img.license}
                    </a>
                  </td>
                  <td>
                    <a href={img.sourcePageUrl} target="_blank" rel="noreferrer">
                      Wikimedia Commons
                    </a>
                    <div className="mono" style={{ fontSize: 'var(--text-xs)' }}>
                      Checked: {img.dateChecked}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Hardware Prototype Photo Placeholders</h2>
        <p style={{ marginBottom: 0 }}>
          Dedicated <strong>&ldquo;Prototype photo coming&rdquo;</strong> slots are reserved on{' '}
          <Link to="/problem">Problem & Case Context</Link>,{' '}
          <Link to="/build-and-cost">Build & Cost</Link>, and{' '}
          <Link to="/experiments">Experiments</Link> until our benchtop hardware photographs are
          captured. Full audit records are also tracked in <code>docs/IMAGE_CREDITS.md</code>.
        </p>
      </section>
    </div>
  );
}
