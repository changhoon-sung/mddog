const flowNode = { className: 'mdd-node' };
const flowEdge = { className: 'mdd-edge', strokeWidth: 1.5 };
const flowLabel = { className: 'mdd-node-label', textAnchor: 'middle', dominantBaseline: 'central' } as const;

function FlowMarker({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 10 5 0 10z" className="mdd-arrow" />
      </marker>
    </defs>
  );
}

/** Write, then Save, then mddog reloads, top to bottom: the flowchart for narrow screens. */
export function FlowSvgVertical({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 220 236" className={className}>
      <FlowMarker id={id} />
      <rect x="40" y="2" width="140" height="48" rx="6" {...flowNode} />
      <rect x="40" y="94" width="140" height="48" rx="6" {...flowNode} />
      <rect x="20" y="186" width="180" height="48" rx="6" {...flowNode} />
      <path d="M110 50v38" {...flowEdge} markerEnd={`url(#${id})`} />
      <path d="M110 142v38" {...flowEdge} markerEnd={`url(#${id})`} />
      <text x="110" y="26" fontSize={16} {...flowLabel}>Write</text>
      <text x="110" y="118" fontSize={16} {...flowLabel}>Save</text>
      <text x="110" y="210" fontSize={16} {...flowLabel}>mddog reloads</text>
    </svg>
  );
}

export function FlowSvg({ id }: { id: string }) {
  return (
    <>
      <svg viewBox="0 0 520 64" className="lp-flow-h">
        <FlowMarker id={`${id}-h`} />
        <rect x="2" y="10" width="120" height="44" rx="6" {...flowNode} />
        <rect x="186" y="10" width="120" height="44" rx="6" {...flowNode} />
        <rect x="370" y="10" width="148" height="44" rx="6" {...flowNode} />
        <path d="M122 32h58" {...flowEdge} markerEnd={`url(#${id}-h)`} />
        <path d="M306 32h58" {...flowEdge} markerEnd={`url(#${id}-h)`} />
        <text x="62" y="32" fontSize={15} {...flowLabel}>Write</text>
        <text x="246" y="32" fontSize={15} {...flowLabel}>Save</text>
        <text x="444" y="32" fontSize={15} {...flowLabel}>mddog reloads</text>
      </svg>
      <FlowSvgVertical id={`${id}-v`} className="lp-flow-v" />
    </>
  );
}
