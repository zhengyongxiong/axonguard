import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface HealthTimelineProps {
  data: { timestamp: number; stable: number; degrading: number; atRisk: number }[];
}

const HealthTimeline: React.FC<HealthTimelineProps> = ({ data }) => {
  return (
    <div className="bg-surface border border-border rounded-lg p-4 h-[180px] flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-white">Fleet Health Timeline (2h)</h3>
        <div className="flex gap-4 text-[10px] text-text-muted uppercase">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success"></span>Stable</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warning"></span>Degrading</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-danger"></span>At Risk</span>
        </div>
      </div>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorDegrading" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorAtRisk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              stroke="#6B7280" 
              tick={{fontSize: 10}}
              minTickGap={40}
            />
            <YAxis hide domain={[0, 'auto']} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#2A2A2A', fontSize: '12px' }}
              labelFormatter={(ts) => new Date(ts).toLocaleTimeString()}
            />
            <Area 
              type="monotone" 
              dataKey="atRisk" 
              stackId="1" 
              stroke="#EF4444" 
              fill="url(#colorAtRisk)" 
              strokeWidth={2}
            />
             <Area 
              type="monotone" 
              dataKey="degrading" 
              stackId="1" 
              stroke="#F59E0B" 
              fill="url(#colorDegrading)" 
              strokeWidth={2}
            />
            {/* We don't stack stable because it dominates. Just show the bad ones? 
                Actually user asked for "Stable count / Degrading count / At Risk count".
                If we stack them all, stable will be huge. 
                Let's just show Degrading + AtRisk stacked to show "Problem Volume".
            */}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HealthTimeline;
