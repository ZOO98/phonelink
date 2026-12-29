import type { HostState } from '../lib/types';

export function HostChipStrip({
  hosts,
  activeHostId,
  onSelect,
}: {
  hosts: HostState[];
  activeHostId: string;
  onSelect: (hostId: string) => void;
}) {
  if (hosts.length <= 1) return null;
  const segmented = hosts.length <= 3;

  return (
    <div className="host-strip" role="tablist" aria-label="切换设备线路">
      <div className={segmented ? 'ios-segmented' : 'chip-strip'}>
        {hosts.map(h => {
          const selected = h.id === activeHostId;
          return (
            <button
              key={h.id}
              type="button"
              role="tab"
              aria-selected={selected}
              title={h.name}
              className={
                segmented
                  ? `ios-segmented__btn ${selected ? 'ios-segmented__btn--active' : ''}`
                  : `sim-chip ${selected ? 'sim-chip--selected' : ''}`
              }
              onClick={() => onSelect(h.id)}
            >
              <span className={`dot ${h.connected ? 'dot--ok' : 'dot--warn'}`} />
              <span className={segmented ? 'ios-segmented__label' : 'sim-chip__label'}>{h.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
