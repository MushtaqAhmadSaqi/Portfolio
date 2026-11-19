import React, { useState } from 'react';
import type { ProjectItem } from '../types';

interface ArchitectureDiagramProps {
  project: ProjectItem;
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({ project }) => {
  const { nodes, edges, viewBox } = project.architectureDiagram;
  const [activeId, setActiveId] = useState<string>(nodes[0]?.id ?? '');

  const activeNode = nodes.find((n) => n.id === activeId) ?? nodes[0];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="arch-diagram-shell">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.6rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.78rem',
          color: 'var(--ink-muted)',
        }}
      >
        <span>{project.architecturePreview.caption}</span>
        <span>Inspect node</span>
      </div>

      <svg
        viewBox={viewBox}
        className="arch-diagram-svg"
        role="img"
        aria-label={`${project.title} interactive system architecture diagram`}
      >
        <defs>
          <marker
            id={`arrow-${project.slug}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>

        {edges.map((edge) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;
          const x1 = from.x + 142;
          const y1 = from.y + 38;
          const x2 = to.x - 4;
          const y2 = to.y + 38;
          const midX = (x1 + x2) / 2;
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="arch-edge-path"
                markerEnd={`url(#arrow-${project.slug})`}
              />
              <text
                x={midX}
                y={y1 - 10}
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontFamily="var(--font-mono)"
                fontSize="10"
              >
                {edge.label}
              </text>
            </g>
          );
        })}

        {nodes.map((node) => {
          const isActive = node.id === activeNode?.id;
          return (
            <g
              key={node.id}
              className={`arch-node-group${isActive ? ' is-active' : ''}`}
              tabIndex={0}
              role="button"
              aria-pressed={isActive}
              aria-label={`${node.label}: ${node.sublabel}`}
              onMouseEnter={() => setActiveId(node.id)}
              onFocus={() => setActiveId(node.id)}
              onClick={() => setActiveId(node.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveId(node.id);
                }
              }}
            >
              <rect
                x={node.x}
                y={node.y}
                width="140"
                height="76"
                rx="3"
                className="arch-node-rect"
              />
              <rect
                x={node.x}
                y={node.y}
                width="140"
                height="3"
                fill={isActive ? 'var(--accent)' : 'var(--border-strong)'}
              />
              <text
                x={node.x + 10}
                y={node.y + 22}
                fill="var(--accent)"
                fontFamily="var(--font-mono)"
                fontSize="9"
              >
                {node.layer.toUpperCase()}
              </text>
              <text
                x={node.x + 10}
                y={node.y + 42}
                fill="var(--ink)"
                fontFamily="var(--font-sans)"
                fontSize="12"
                fontWeight="600"
              >
                {node.label}
              </text>
              <text
                x={node.x + 10}
                y={node.y + 60}
                fill="var(--ink-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="10"
              >
                {node.sublabel}
              </text>
            </g>
          );
        })}
      </svg>

      {activeNode ? (
        <div className="arch-detail-readout">
          <strong style={{ color: 'var(--ink)' }}>{activeNode.label}:</strong>{' '}
          {activeNode.detail}
        </div>
      ) : null}
    </div>
  );
};
