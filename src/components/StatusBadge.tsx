import { Icon, type IconName } from './icons/Icon';
import type { DrainDiagnosisState } from '../simulator/types';

const STATE_CONFIG: Record<
  DrainDiagnosisState,
  { badgeClass: string; icon: IconName; label: string }
> = {
  NORMAL: { badgeClass: 'badge badge--ok', icon: 'check', label: 'NORMAL' },
  SUSPECTED_BLOCKAGE: {
    badgeClass: 'badge badge--amber',
    icon: 'alert',
    label: 'SUSPECTED BLOCKAGE',
  },
  HIGH_INFLOW: { badgeClass: 'badge badge--info', icon: 'pump', label: 'HIGH INFLOW' },
  BACKWATER: { badgeClass: 'badge badge--amber', icon: 'chamber', label: 'BACKWATER' },
  INCONCLUSIVE: {
    badgeClass: 'badge badge--info',
    icon: 'wrench',
    label: 'INCONCLUSIVE',
  },
  SENSOR_FAULT: { badgeClass: 'badge badge--red', icon: 'sensor', label: 'SENSOR FAULT' },
  DEVICE_OFFLINE: {
    badgeClass: 'badge badge--red',
    icon: 'offline',
    label: 'DEVICE OFFLINE',
  },
};

export function StatusBadge({ state }: { state: DrainDiagnosisState }) {
  const cfg = STATE_CONFIG[state];
  return (
    <span className={cfg.badgeClass}>
      <Icon name={cfg.icon} size={14} />
      <span>{cfg.label}</span>
    </span>
  );
}
