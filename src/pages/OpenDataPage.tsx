import { useEffect, useState } from 'react';
import { DataSourceBadge } from '../components/DataSourceBadge';
import vettedSeed from '../data/vetted_sources_seed.json';

interface ApiDataset {
  id: number;
  name: string;
  source_url: string;
  licence: string;
  attribution: string;
  status: string;
  last_retrieved: string | null;
}

const CONTEXT_NOTES: Record<string, string> = {
  open_meteo_vadodara: 'Vadodara hourly precipitation forecast displayed as contextual rain risk.',
  osm_overpass_vadodara_drains:
    'Local culvert, drain, and road geometry around Vadodara (server-cached extract).',
  nasa_power_vadodara: 'Gridded daily precipitation context for regional seasonal checks.',
  openalex_drainage_literature: 'Metadata-only research bibliography index (CC0).',
  imd_public_bulletins: 'Link-only weather warnings; redistribution disabled per IMD terms.',
  india_wris_layers: 'Auto-disabled pending formal terms of service review.',
};

export function OpenDataPage() {
  const [datasets, setDatasets] = useState<ApiDataset[]>([]);

  useEffect(() => {
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000';
    fetch(`${base}/api/datasets`)
      .then((r) => r.json())
      .then((rows: ApiDataset[]) => {
        if (Array.isArray(rows)) setDatasets(rows);
      })
      .catch(() => setDatasets([]));
  }, []);

  return (
    <div className="container">
      <div className="eyebrow">External Context & Provenance</div>
      <h1>Open Data & Context</h1>
      <p>
        External public datasets provide rainfall, geospatial, and research context alongside
        JalRakshak diagnostics. They are strictly isolated from sensor telemetry and never count as
        JalRakshak accuracy evidence.
      </p>

      {/* Active Collector Registry */}
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Automated Context Sources & Governance</h2>
        {datasets.length === 0 ? (
          <p style={{ color: 'var(--color-ink-muted)' }}>
            Live collector status loads when FastAPI is running. Policy summary below reflects
            approved sources in <code>docs/LEGAL_DATA_LOG.md</code>.
          </p>
        ) : (
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Collector source status"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Source</th>
                  <th scope="col">Status</th>
                  <th scope="col">Licence / Attribution</th>
                  <th scope="col">Why it matters</th>
                </tr>
              </thead>
              <tbody>
                {datasets.map((ds) => (
                  <tr key={ds.id}>
                    <td className="mono">{ds.name}</td>
                    <td>
                      <span
                        className={`badge ${ds.status === 'enabled' ? 'badge--ok' : 'badge--amber'}`}
                      >
                        {ds.status}
                      </span>
                    </td>
                    <td>
                      <DataSourceBadge
                        source={ds.attribution}
                        licence={ds.licence}
                        retrievedAt={ds.last_retrieved}
                      />
                    </td>
                    <td>{CONTEXT_NOTES[ds.name] ?? 'External reference context.'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Vetted Third-Party Benchmark Datasets (Zenodo) */}
      <section className="panel">
        <h2>Third-Party Open Drainage Datasets (Other Sites — Not JalRakshak Data)</h2>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-ink-muted)' }}>
          Verified CC BY 4.0 datasets from external cities/catchments used solely to benchmark
          fault-detection logic and time-series handling:
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {vettedSeed.datasets_verified_open.map((ds) => (
            <div
              key={ds.doi}
              style={{
                padding: 'var(--space-4)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-paper)',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{ds.title}</div>
              <DataSourceBadge
                source={`DOI ${ds.doi}`}
                licence={ds.licence}
                retrievedAt={vettedSeed._meta.verified_on}
              />
              <p
                style={{ marginTop: 'var(--space-2)', marginBottom: 0, fontSize: 'var(--text-sm)' }}
              >
                <strong>Why it matters:</strong> {ds.use} ({ds.coverage})
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
