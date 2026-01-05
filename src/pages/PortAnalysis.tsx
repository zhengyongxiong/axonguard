import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import TimeSeriesChart from '../components/TimeSeriesChart';
import { ArrowLeft, TrendingUp, Minus, Wrench, Clock, FileText, CheckSquare, MessageSquare, History, User } from 'lucide-react';
import clsx from 'clsx';
import type { DriverType } from '../types';

const PortAnalysis: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPort, performMaintenance, addPortNote } = useData();
  const [port, setPort] = useState(getPort(id || ''));
  const [timeWindow, setTimeWindow] = useState<'5m' | '1h'>('5m');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [noteInput, setNoteInput] = useState('');
  const [engineerName] = useState('Alex Chen'); // Simulated logged-in user

  // Update port data as simulation runs
  useEffect(() => {
    if (!id) return;
    const interval = setInterval(() => {
       const p = getPort(id);
       if (p) setPort(p);
    }, 1000); // UI update rate
    return () => clearInterval(interval);
  }, [id, getPort]);

  if (!port) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-text-muted">
            <p>Port not found.</p>
            <button onClick={() => navigate('/')} className="mt-4 text-primary hover:underline">Return to Overview</button>
        </div>
    );
  }

  const chartData = timeWindow === '5m' ? port.history : port.historyHourly;
  
  const handleMaintenanceCheck = (task: string) => {
      setChecklist(prev => ({ ...prev, [task]: true }));
      // Log individual step?
      if (!checklist[task]) {
          // Log "Inspection" or similar if needed, but maybe just wait for complete?
          // User asked for "Maintenance / Action Log... Log entries include Action type".
          // Let's log immediately to show "real-time" tracking.
          performMaintenance(port.id, `Checklist: ${task}`, engineerName);
      }
  };

  const executeMaintenance = () => {
      // This is the "Fix" button
      performMaintenance(port.id, 'Cleaning & Reset', engineerName, 'Performed standard cleaning procedure.');
      setChecklist({});
  };

  const handleAddNote = () => {
      if (!noteInput.trim()) return;
      addPortNote(port.id, engineerName, noteInput);
      setNoteInput('');
  };

  const getRcaExplanation = (driver: DriverType) => {
      switch(driver) {
          case 'Micro-bend': return "Optical power drift negative while noise floor increases; temperature stable → likely fiber micro-bend or tight routing.";
          case 'Contamination': return "Significant SNR drop and Noise Floor rise; Power relatively stable → likely connector end-face contamination.";
          case 'Thermal drift': return "Correlation between temperature rise and signal drift detected. Check airflow or module thermal coupling.";
          case 'Vibration': return "High frequency vibration components detected matching fan rotation signature. Check physical mounting.";
          default: return "Signal metrics within nominal operating range.";
      }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col overflow-y-auto">
      
      {/* Header */}
      <div className="flex items-start justify-between shrink-0">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 hover:bg-surfaceHighlight rounded-full transition-colors text-text-secondary">
               <ArrowLeft size={20} />
            </button>
            <div>
               <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-white tracking-tight">{port.name}</h1>
                  <span className={clsx(
                      "px-2 py-0.5 rounded text-xs font-medium uppercase",
                      port.status === 'stable' ? "bg-success/10 text-success" : 
                      port.status === 'degrading' ? "bg-warning/10 text-warning" : "bg-danger/10 text-danger"
                  )}>
                      {port.status}
                  </span>
               </div>
               <div className="flex items-center gap-4 text-sm text-text-muted font-mono mt-1">
                  <span>Rack {port.metadata.rack}-{port.metadata.row}</span>
                  <span className="w-1 h-1 rounded-full bg-text-muted"></span>
                  <span>{port.metadata.link_speed}</span>
                  <span className="w-1 h-1 rounded-full bg-text-muted"></span>
                  <span>{port.metadata.optics_type}</span>
               </div>
            </div>
         </div>

         <div className="flex items-center gap-6">
             {/* Time Window Toggle */}
             <div className="bg-surface border border-border rounded-lg p-1 flex">
                 <button 
                    onClick={() => setTimeWindow('5m')}
                    className={clsx(
                        "px-3 py-1.5 rounded text-xs font-medium transition-colors",
                        timeWindow === '5m' ? "bg-primary/20 text-primary" : "text-text-muted hover:text-white"
                    )}
                 >
                    5m (High Res)
                 </button>
                 <button 
                    onClick={() => setTimeWindow('1h')}
                    className={clsx(
                        "px-3 py-1.5 rounded text-xs font-medium transition-colors",
                        timeWindow === '1h' ? "bg-primary/20 text-primary" : "text-text-muted hover:text-white"
                    )}
                 >
                    24h (Trend)
                 </button>
             </div>

             <div className="flex items-center gap-8 bg-surface border border-border px-6 py-3 rounded-lg">
                 <div className="text-right">
                    <div className="text-xs text-text-muted uppercase tracking-wider">Health Score</div>
                    <div className={clsx(
                        "text-2xl font-bold",
                        port.healthScore > 90 ? "text-success" : port.healthScore > 70 ? "text-warning" : "text-danger"
                    )}>{port.healthScore}%</div>
                 </div>
                 <div className="w-px h-8 bg-border"></div>
                 <div className="text-right">
                    <div className="text-xs text-text-muted uppercase tracking-wider">Degradation Index</div>
                    <div className="flex items-center justify-end gap-2">
                        <div className={clsx(
                            "text-2xl font-bold font-mono",
                            port.degradationIndex > 0.5 ? "text-danger" : port.degradationIndex > 0.2 ? "text-warning" : "text-success"
                        )}>
                            {port.degradationIndex.toFixed(2)}
                        </div>
                        {port.degradationIndex > 0.2 ? <TrendingUp size={16} className="text-warning" /> : <Minus size={16} className="text-text-muted" />}
                    </div>
                 </div>
             </div>
         </div>
      </div>

      {/* Historical Stats Bar */}
      <div className="grid grid-cols-3 gap-4 bg-surfaceHighlight/20 border border-border rounded-lg p-4 shrink-0">
          <div className="flex items-center gap-3">
              <div className="p-2 bg-surfaceHighlight rounded-full text-text-muted"><History size={16} /></div>
              <div>
                  <div className="text-sm font-bold text-white">{port.stats.degradationEventsLast30Days} Events</div>
                  <div className="text-xs text-text-muted">Degradation (30 Days)</div>
              </div>
          </div>
          <div className="flex items-center gap-3">
              <div className="p-2 bg-surfaceHighlight rounded-full text-text-muted"><Wrench size={16} /></div>
              <div>
                  <div className="text-sm font-bold text-white">{port.stats.maintenanceActionsLast30Days} Actions</div>
                  <div className="text-xs text-text-muted">Maintenance (30 Days)</div>
              </div>
          </div>
          <div className="flex items-center gap-3">
              <div className="p-2 bg-surfaceHighlight rounded-full text-text-muted"><FileText size={16} /></div>
              <div>
                  <div className="text-sm font-bold text-white">{port.stats.isRepeatedIssue ? 'Yes' : 'No'}</div>
                  <div className="text-xs text-text-muted">Repeated Issue Flag</div>
              </div>
          </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0">
         {/* Optical Power */}
         <TimeSeriesChart 
            title="Optical Power (RX)"
            data={chartData}
            dataKey="rx_power_dbm"
            unit="dBm"
            color="#3B82F6" 
            domain={[-15, 0]}
            zones={[
                { y1: -2, y2: 0, color: '#10B981', opacity: 0.1 },
                { y1: -10, y2: -2, color: '#10B981', opacity: 0.05 },
                { y1: -12, y2: -10, color: '#F59E0B', opacity: 0.1 },
            ]}
         />

         {/* Noise Floor */}
         <TimeSeriesChart 
            title="Noise Floor"
            data={chartData}
            dataKey="noise_floor_db"
            unit="dB"
            color="#8B5CF6" 
            domain={[-70, -30]}
            threshold={-40}
         />

         {/* SNR */}
         <TimeSeriesChart 
            title="Signal-to-Noise Ratio (SNR)"
            data={chartData}
            dataKey="snr_db"
            unit="dB"
            color="#10B981" 
            domain={[0, 40]}
            threshold={18}
         />

         {/* Vibration */}
         <TimeSeriesChart 
            title="Micro-Vibration (RMS)"
            data={chartData}
            dataKey="vib_rms_g"
            unit="G"
            color="#EC4899" 
            domain={[0, 0.5]}
         />
      </div>

      {/* Lower Section: Analysis Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0 pb-6">
        
        {/* RCA Card */}
        <div className="bg-surface border border-border rounded-lg p-6 h-full flex flex-col">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <FileText size={16} className="text-primary" />
                Root Cause Analysis
            </h3>
            
            <div className="flex-1">
                <div className="mb-4">
                    <div className="text-xs text-text-muted uppercase mb-1">Primary Driver</div>
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-white">{port.primaryDriver}</span>
                        {port.primaryDriver !== 'None' && (
                             <span className="text-xs px-2 py-0.5 rounded bg-surfaceHighlight border border-border text-text-secondary">
                                Confidence: {(port.driverConfidence * 100).toFixed(0)}%
                             </span>
                        )}
                    </div>
                </div>
                
                <div className="bg-surfaceHighlight/30 p-3 rounded border border-border/50">
                    <div className="text-[10px] text-text-muted uppercase mb-2">Automated Explanation</div>
                    <p className="text-sm text-text-secondary leading-relaxed">
                        {getRcaExplanation(port.primaryDriver)}
                    </p>
                </div>
            </div>
        </div>

        {/* Maintenance Workflow */}
        <div className="bg-surface border border-border rounded-lg p-6 h-full flex flex-col">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <CheckSquare size={16} className="text-primary" />
                Maintenance Workflow
            </h3>
            
            <div className="flex-1 space-y-3">
                {['Inspect connector end-face', 'Clean connector & re-seat', 'Verify cable bend radius > 30mm', 'Check module temperature'].map((item, i) => (
                    <label key={i} className="flex items-start gap-3 cursor-pointer group p-2 hover:bg-surfaceHighlight rounded transition-colors">
                        <input 
                            type="checkbox" 
                            className="mt-1 w-4 h-4 rounded border-border bg-surfaceHighlight checked:bg-primary checked:border-primary transition-colors"
                            checked={!!checklist[item]}
                            onChange={() => handleMaintenanceCheck(item)}
                            disabled={port.status === 'stable'}
                        />
                        <span className={clsx("text-sm transition-colors", checklist[item] ? "text-text-primary line-through opacity-70" : "text-text-secondary")}>
                            {item}
                        </span>
                    </label>
                ))}
            </div>

            <button 
                onClick={executeMaintenance}
                disabled={port.status === 'stable' || Object.keys(checklist).length === 0}
                className="mt-4 w-full py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary text-white rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
                <Wrench size={16} /> Complete & Resolve
            </button>
        </div>

        {/* Persistent Log & Notes */}
        <div className="bg-surface border border-border rounded-lg p-6 h-full flex flex-col">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Clock size={16} className="text-primary" />
                Action Log & Notes
            </h3>
            
            {/* Input */}
            <div className="flex gap-2 mb-4">
                <input 
                    type="text" 
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add engineer note..." 
                    className="flex-1 bg-surfaceHighlight border border-border rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary placeholder:text-text-muted"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                />
                <button onClick={handleAddNote} className="p-1.5 bg-primary/10 text-primary rounded hover:bg-primary/20">
                    <MessageSquare size={16} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[200px] pr-2 space-y-3 custom-scrollbar">
                {port.maintenanceLogs.length === 0 ? (
                    <div className="text-xs text-text-muted italic py-4 text-center">No recent activity.</div>
                ) : (
                    port.maintenanceLogs.map((log, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs animate-in fade-in slide-in-from-left-2 border-l-2 border-border pl-3 py-0.5">
                            <div className="w-full">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-text-muted text-[10px]">
                                        {new Date(log.timestamp).toLocaleTimeString()}
                                    </span>
                                    <span className="flex items-center gap-1 text-[10px] text-text-secondary bg-surfaceHighlight px-1.5 rounded">
                                        <User size={8} /> {log.technician}
                                    </span>
                                </div>
                                <div className="font-medium text-text-primary mt-1">{log.action}</div>
                                {log.notes && (
                                    <div className="text-text-muted text-[10px] mt-0.5 italic">"{log.notes}"</div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default PortAnalysis;
