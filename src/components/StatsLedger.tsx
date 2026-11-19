import React from 'react';
import type { StatItem } from '../types';

interface StatsLedgerProps {
  stats: StatItem[];
}

export const StatsLedger: React.FC<StatsLedgerProps> = ({ stats }) => {
  return (
    <section
      className="band scroll-chapter"
      aria-label="Key engineering metrics"
      data-xray-label="STATS // 4-col ledger"
    >
      <div className="container">
        <div className="stats-ledger">
          {stats.map((item) => {
            const formatted =
              item.decimals > 0
                ? item.value.toFixed(item.decimals)
                : item.value.toLocaleString('en-US');
            return (
              <div key={item.id} className="stat-cell">
                <p className="stat-value">
                  {formatted}
                  {item.suffix}
                </p>
                <p className="stat-label">{item.label}</p>
                <p className="stat-sub">{item.subtext}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
