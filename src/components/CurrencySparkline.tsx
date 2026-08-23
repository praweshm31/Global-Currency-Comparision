import React from 'react';
import { generateTrendPoints } from '../services/exchangeRateService';

interface CurrencySparklineProps {
  code: string;
  rate: number;
  width?: number;
  height?: number;
  color?: string;
}

export const CurrencySparkline: React.FC<CurrencySparklineProps> = ({
  code,
  rate,
  width = 80,
  height = 24,
  color = '#3b82f6',
}) => {
  const points = generateTrendPoints(code, rate);
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  // Calculate SVG path
  const svgPoints = points
    .map((p, idx) => {
      const x = (idx / (points.length - 1)) * (width - 4) + 2;
      const y = height - 4 - ((p - min) / range) * (height - 8) + 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const isUp = points[points.length - 1] >= points[0];
  const strokeColor = isUp ? '#10b981' : '#f43f5e';

  return (
    <div className="flex items-center space-x-1" title="7-Day Simulated Currency Trend">
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={svgPoints}
        />
        {/* End Dot */}
        {points.length > 0 && (
          <circle
            cx={(width - 2).toFixed(1)}
            cy={(
              height - 4 - ((points[points.length - 1] - min) / range) * (height - 8) + 2
            ).toFixed(1)}
            r="2"
            fill={strokeColor}
          />
        )}
      </svg>
      <span className={`text-[10px] font-mono font-semibold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
        {isUp ? '+0.4%' : '-0.3%'}
      </span>
    </div>
  );
};
