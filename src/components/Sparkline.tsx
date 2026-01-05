import React from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import type { DataPoint } from '../types';

interface SparklineProps {
  data: DataPoint[];
  dataKey: keyof DataPoint;
  color: string;
  domain?: [number | 'auto', number | 'auto'];
}

const Sparkline: React.FC<SparklineProps> = ({ data, dataKey, color, domain = ['auto', 'auto'] }) => {
  return (
    <div className="h-16 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`spark-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <YAxis domain={domain} hide />
          <Area 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            fill={`url(#spark-${dataKey})`} 
            strokeWidth={1.5}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Sparkline;
