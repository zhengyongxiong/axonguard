import React from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import type { Port } from '../types';
import { AlertTriangle, TrendingUp } from 'lucide-react';

interface PortGridProps {
  ports: Port[];
  highlightId?: string;
}

const PortGrid: React.FC<PortGridProps> = ({ ports, highlightId }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-surface border border-border rounded-lg p-6 h-full overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">Port Health Matrix</h2>
        <div className="flex gap-4 text-xs text-text-muted">
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-success rounded-sm"></div> Stable
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-warning rounded-sm"></div> Degrading
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 bg-danger rounded-sm animate-pulse"></div> At Risk
           </div>
        </div>
      </div>

      <div className="grid grid-cols-8 md:grid-cols-16 gap-1.5">
        {ports.map((port) => {
          const isHighlighted = highlightId && port.id.toLowerCase() === highlightId.toLowerCase();
          
          return (
          <div
            key={port.id}
            id={`port-cell-${port.id}`}
            onClick={() => navigate(`/port/${port.id}`)}
            className={clsx(
              "aspect-square rounded-sm cursor-pointer transition-all duration-300 relative group flex items-center justify-center",
              "hover:z-10 hover:shadow-lg hover:ring-2 ring-surface",
              isHighlighted && "ring-2 ring-primary scale-110 z-20 shadow-[0_0_15px_rgba(59,130,246,0.6)]",
              port.status === 'stable' && "bg-success/80 hover:bg-success",
              port.status === 'degrading' && "bg-warning/80 hover:bg-warning",
              port.status === 'at-risk' && "bg-danger/90 hover:bg-danger animate-pulse"
            )}
          >
            {/* Text for bad ports */}
            {port.status !== 'stable' && (
                <span className="text-[8px] font-bold text-black/80">{port.id.replace('P','')}</span>
            )}
            
            {/* Icons for bad ports */}
            {port.status === 'degrading' && (
                <TrendingUp size={10} className="absolute top-0 right-0 text-black/60 p-[1px]" />
            )}
            {port.status === 'at-risk' && (
                <AlertTriangle size={10} className="absolute top-0 right-0 text-white p-[1px]" />
            )}

            {/* Custom Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-surfaceHighlight border border-border rounded shadow-xl z-20 p-2.5 pointer-events-none">
               <div className="text-xs font-bold text-white mb-1">{port.id} - Rack {port.metadata.rack}-{port.metadata.row}</div>
               <div className="flex justify-between text-xs text-text-secondary mb-1">
                  <span>Health Score</span>
                  <span className={clsx(
                    port.healthScore > 90 ? "text-success" : port.healthScore > 70 ? "text-warning" : "text-danger"
                  )}>{port.healthScore}%</span>
               </div>
               <div className="text-[10px] text-text-muted">
                 {port.status === 'stable' ? 'Signal Stable' : `${port.primaryDriver} (${(port.driverConfidence*100).toFixed(0)}%)`}
               </div>
            </div>
          </div>
        )})}
      </div>
    </div>
  );
};

export default PortGrid;
