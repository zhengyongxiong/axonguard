import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea } from 'recharts';
import type { DataPoint } from '../types';

interface TimeSeriesChartProps {
  title: string;
  data: DataPoint[];
  dataKey: keyof DataPoint;
  color: string;
  unit: string;
  domain?: [number, number] | ['auto', 'auto'];
  zones?: { y1: number; y2: number; color: string; opacity: number }[];
  threshold?: number;
}

const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({ title, data, dataKey, color, unit, domain = ['auto', 'auto'], zones, threshold }) => {
  return (
    <div className="bg-surface border border-border rounded-lg p-4 h-[300px] flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
        <span className="text-xs font-mono text-text-muted">{unit}</span>
      </div>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(ts) => new Date(ts).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              stroke="#6B7280" 
              tick={{fontSize: 10}}
              minTickGap={30}
            />
            <YAxis 
              domain={domain} 
              stroke="#6B7280" 
              tick={{fontSize: 10}}
              width={30}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#2A2A2A', fontSize: '12px' }}
              itemStyle={{ color: '#E5E7EB' }}
              labelStyle={{ color: '#9CA3AF', marginBottom: '4px' }}
              labelFormatter={(ts) => new Date(ts).toLocaleTimeString()}
              formatter={(value: number | string | Array<number | string> | undefined) => [
                value === undefined ? '' : (typeof value === 'number' ? value.toFixed(2) : value), 
                title
              ]}
            />
            
            {zones && zones.map((zone, i) => (
               <ReferenceArea key={i} y1={zone.y1} y2={zone.y2} fill={zone.color} fillOpacity={zone.opacity} />
            ))}

            {threshold && (
               <ReferenceLine y={threshold} stroke="#EF4444" strokeDasharray="3 3" />
            )}

            <Area 
              type="monotone" 
              dataKey={dataKey} 
              stroke={color} 
              fillOpacity={1} 
              fill={`url(#color-${dataKey})`} 
              strokeWidth={2}
              isAnimationActive={false} // Disable animation for real-time feel
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TimeSeriesChart;
