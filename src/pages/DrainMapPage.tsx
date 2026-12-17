import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DataSourceBadge } from '../components/DataSourceBadge';
import { api } from '../services/api';

interface DrainNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  is_demo: boolean;
  device_status: string;
}

const DEMO_DRAINS: DrainNode[] = [
  {
    id: 'JR-01',
    name: 'Expo Benchtop Rig (DEMO)',
    lat: 22.3135,
    lng: 73.2355,
    is_demo: true,
    device_status: 'DEMO / SIMULATED',
  },
  {
    id: 'JR-014',
    name: 'Ajwa Crossroads Illustrative Node (DEMO)',
    lat: 22.3156,
    lng: 73.2412,
    is_demo: true,
    device_status: 'ILLUSTRATIVE / DEMO',
  },
];

export function DrainMapPage() {
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [drains, setDrains] = useState<DrainNode[]>(DEMO_DRAINS);
  const [asTable, setAsTable] = useState(false);

  useEffect(() => {
    api
      .health()
      .then(() =>
        fetch(
          `${(import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000'}/api/drains`,
        )
          .then((r) => r.json())
          .then((rows: DrainNode[]) => {
            if (Array.isArray(rows) && rows.length > 0) setDrains(rows);
          }),
      )
      .catch(() => setDrains(DEMO_DRAINS));
  }, []);

  useEffect(() => {
    if (asTable || !mapEl.current || mapRef.current) return;

    const map = L.map(mapEl.current).setView([22.314, 73.238], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    drains.forEach((d) => {
      L.circleMarker([d.lat, d.lng], {
        radius: 9,
        color: '#01294A',
        fillColor: '#01857A',
        fillOpacity: 0.85,
        weight: 2,
      })
        .addTo(map)
        .bindPopup(
          `<strong>${d.id}</strong>: ${d.name}<br/>Status: ${d.device_status}${d.is_demo ? '<br/><em>ILLUSTRATIVE / DEMO node</em>' : ''}`,
        );
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [asTable, drains]);

  return (
    <div className="container container--wide">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div>
          <div className="eyebrow">Vadodara Geospatial Context</div>
          <h1 style={{ marginBottom: 0 }}>Drain Map</h1>
        </div>
        <button type="button" className="btn btn--secondary" onClick={() => setAsTable((v) => !v)}>
          {asTable ? 'View interactive map' : 'View nodes as table'}
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 'var(--space-4)' }}>
        <DataSourceBadge
          source="OpenStreetMap Base Layer + Demo Nodes"
          licence="ODbL 1.0"
          isThirdParty
        />
        <p style={{ marginTop: 'var(--space-2)', marginBottom: 0, fontSize: 'var(--text-sm)' }}>
          All pins currently displayed (`JR-01`, `JR-014`) are <strong>ILLUSTRATIVE / DEMO</strong>{' '}
          coordinates in eastern Vadodara—not live municipal field sensors.
        </p>
      </div>

      {asTable ? (
        <div
          className="panel table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Drain map nodes table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Drain ID</th>
                <th scope="col">Name</th>
                <th scope="col">Coordinates</th>
                <th scope="col">Classification</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {drains.map((d) => (
                <tr key={d.id}>
                  <td className="mono">{d.id}</td>
                  <td>{d.name}</td>
                  <td className="mono">
                    {d.lat.toFixed(4)}, {d.lng.toFixed(4)}
                  </td>
                  <td>{d.is_demo ? 'ILLUSTRATIVE / DEMO' : 'Field Node'}</td>
                  <td className="mono">{d.device_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          ref={mapEl}
          style={{
            height: 440,
            width: '100%',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface-subtle)',
          }}
          aria-label="Interactive map of Vadodara demonstration drain nodes"
        />
      )}
    </div>
  );
}
