import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Activity, Thermometer, Waves, TrendingUp, ArrowRight } from 'lucide-react';
import type { Port, DriverType } from '../types';
import clsx from 'clsx';

interface TopRiskPortsProps {
  ports: Port[];
}

const DriverIcon: React.FC<{ driver: DriverType }> = ({ driver }) => {
  switch (driver) {
    case 'Micro-bend': return <Activity size={14} className="text-warning" />;
    case 'Contamination': return <AlertTriangle size={14} className="text-warning" />;
    case 'Thermal drift': return <Thermometer size={14} className="text-warning" />;
    case 'Vibration': return <Waves size={14} className="text-warning" />;
    default: return <span className="w-3.5 h-3.5 block rounded-full bg-success/20" />;
  }
};

const TopRiskPorts: React.FC<TopRiskPortsProps> = ({ ports }) => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');

  // Sort by degradation index desc, take top 8
  const riskPorts = ports
    .filter(p => p.status !== 'stable' || p.degradationIndex > 0.1)
    .sort((a, b) => b.degradationIndex - a.degradationIndex)
    .slice(0, 8);

  const filteredPorts = filter 
    ? riskPorts.filter(p => p.id.toLowerCase().includes(filter.toLowerCase()) || p.metadata.rack.toLowerCase().includes(filter.toLowerCase()))
    : riskPorts;

  return (
    <div className="bg-surface border border-border rounded-lg flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-border flex justify-between items-center">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <AlertTriangle size={16} className="text-danger" />
          Top Risk Ports
        </h3>
        <input 
          type="text" 
          placeholder="Search ID..." 
          className="bg-surfaceHighlight border border-border rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-primary"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surfaceHighlight text-text-muted font-medium">
            <tr>
              <th className="px-4 py-2">Port ID</th>
              <th className="px-2 py-2">Status</th>
              <th className="px-2 py-2">Index</th>
              <th className="px-2 py-2">Driver</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {filteredPorts.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-text-muted italic">No high risk ports detected.</td></tr>
            ) : (
                filteredPorts.map(port => (
                <tr 
                    key={port.id} 
                    className="hover:bg-surfaceHighlight/50 cursor-pointer transition-colors group"
                    onClick={() => navigate(`/port/${port.id}`)}
                >
                    <td className="px-4 py-3">
                    <div className="font-mono font-bold text-text-primary">{port.id}</div>
                    <div className="text-[10px] text-text-muted">Rack {port.metadata.rack}-{port.metadata.row}</div>
                    </td>
                    <td className="px-2 py-3">
                    <span className={clsx(
                        "px-1.5 py-0.5 rounded text-[10px] uppercase font-medium border",
                        port.status === 'at-risk' ? "bg-danger/10 text-danger border-danger/20" :
                        port.status === 'degrading' ? "bg-warning/10 text-warning border-warning/20" :
                        "bg-success/10 text-success border-success/20"
                    )}>
                        {port.status}
                    </span>
                    </td>
                    <td className="px-2 py-3 font-mono">
                        <div className="flex items-center gap-1">
                            <span className={port.degradationIndex > 0.5 ? 'text-danger' : 'text-warning'}>
                                {port.degradationIndex.toFixed(2)}
                            </span>
                            {port.degradationIndex > 0.2 && <TrendingUp size={10} className="text-text-muted" />}
                        </div>
                    </td>
                    <td className="px-2 py-3">
                        <div className="flex items-center gap-2" title={port.primaryDriver}>
                            <DriverIcon driver={port.primaryDriver} />
                            <span className="truncate max-w-[80px]">{port.primaryDriver}</span>
                        </div>
                    </td>
                    <td className="px-2 py-3 text-right">
                        <ArrowRight size={14} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TopRiskPorts;
