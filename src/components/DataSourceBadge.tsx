import { Icon } from './icons/Icon';

interface DataSourceBadgeProps {
  source: string;
  licence: string;
  retrievedAt?: string | null;
  isThirdParty?: boolean;
}

export function DataSourceBadge({
  source,
  licence,
  retrievedAt,
  isThirdParty = true,
}: DataSourceBadgeProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        gap: '6px',
        alignItems: 'center',
        fontSize: 'var(--text-xs)',
        fontFamily: 'var(--font-mono)',
      }}
    >
      <span className="badge badge--info">
        <Icon name="data-source" size={12} />
        <span>{source}</span>
      </span>
      <span className="badge">{licence}</span>
      {retrievedAt && <span className="badge">Updated: {retrievedAt.slice(0, 10)}</span>}
      {isThirdParty && (
        <span className="badge badge--amber">External context (not JalRakshak sensor)</span>
      )}
    </div>
  );
}
