interface MetricReadoutProps {
  label: string;
  value: string | number;
  unit: string;
  note?: string;
}

export function MetricReadout({ label, value, unit, note }: MetricReadoutProps) {
  return (
    <div className="metric-readout">
      <div className="metric-readout__label">{label}</div>
      <div className="metric-readout__value">
        <span className="mono">{value}</span>
        {unit && <span className="metric-readout__unit">{unit}</span>}
      </div>
      {note && <div className="metric-readout__note">{note}</div>}
    </div>
  );
}
