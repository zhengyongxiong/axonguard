import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import KPICard from '../components/KPICard';
import PortGrid from '../components/PortGrid';
import TopRiskPorts from '../components/TopRiskPorts';
import HealthTimeline from '../components/HealthTimeline';
import { Network, AlertTriangle, TrendingDown, ShieldCheck, Search } from 'lucide-react';

const SystemOverview: React.FC = () => {
  const { ports, totalPorts, degradingPorts, atRiskPorts, alerts, fleetHealthHistory } = useData();
  const [highlightId, setHighlightId] = useState('');

  const openAlerts = alerts.filter(a => a.status === 'open').length;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500 h-full flex flex-col">
      
      {/* Top Section: KPIs & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[180px]">
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-4">
            <KPICard 
            title="Total Monitored Ports" 
            value={totalPorts} 
            icon={Network}
            status="normal"
            />
            <KPICard 
            title="Degrading Trends" 
            value={degradingPorts} 
            icon={TrendingDown}
            status={degradingPorts > 0 ? 'warning' : 'normal'}
            trend={degradingPorts > 0 ? "+ Increasing" : "Stable"}
            trendDirection={degradingPorts > 0 ? "down" : "neutral"}
            />
            <KPICard 
            title="High Risk Ports" 
            value={atRiskPorts} 
            icon={AlertTriangle}
            status={atRiskPorts > 0 ? 'critical' : 'normal'}
            trend={atRiskPorts > 0 ? "Action Required" : "Optimal"}
            trendDirection={atRiskPorts > 0 ? "down" : "up"}
            />
            <KPICard 
            title="Active Alerts" 
            value={openAlerts} 
            icon={ShieldCheck}
            status={openAlerts > 5 ? 'warning' : 'normal'}
            />
        </div>
        <div className="hidden lg:block">
            <HealthTimeline data={fleetHealthHistory} />
        </div>
      </div>

      {/* Main Content: Split Matrix and Risk List */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
         {/* Left: Port Matrix (Wider) */}
         <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="bg-surface border border-border rounded-lg p-4 flex items-center gap-4">
                <Search size={16} className="text-text-muted" />
                <input 
                   type="text" 
                   placeholder="Quick Locate: Enter Port ID (e.g. P035) or Rack..." 
                   className="bg-transparent border-none focus:ring-0 text-sm text-white w-full placeholder:text-text-muted"
                   value={highlightId}
                   onChange={(e) => setHighlightId(e.target.value)}
                />
            </div>
            <div className="flex-1 min-h-0">
                <PortGrid ports={ports} highlightId={highlightId} />
            </div>
         </div>

         {/* Right: Top Risk Ports */}
         <div className="lg:col-span-1 min-h-0">
             <TopRiskPorts ports={ports} />
         </div>
      </div>
    </div>
  );
};

export default SystemOverview;
