import { useAppContext } from '../context/appContextValue';
import type { DataMode } from '../types/mode';

const MODES: { id: DataMode; label: string }[] = [
  { id: 'LIVE', label: 'LIVE' },
  { id: 'SIMULATED', label: 'SIMULATED' },
  { id: 'REPLAY', label: 'REPLAY' },
];

export function ModeSwitch() {
  const { mode, setMode } = useAppContext();

  return (
    <div className="mode-switch" role="group" aria-label="Telemetry data mode">
      {MODES.map((item) => {
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`mode-switch__btn${active ? ' mode-switch__btn--active' : ''}`}
            aria-pressed={active}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
