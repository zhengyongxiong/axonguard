import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { AlertTriangle, CheckCircle, X, ArrowRight, Info, User, Clock, Loader2, CheckSquare } from 'lucide-react';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
import Sparkline from '../components/Sparkline';
import type { Alert, AlertStatus } from '../types';

const AlertsEvents: React.FC = () => {
  const { alerts, acknowledgeAlert, updateAlertStatus, getPort } = useData();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'open' | 'acknowledged' | 'in-progress' | 'resolved'>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'warning' | 'critical'>('all');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [currentUser] = useState('Alex Chen');

  const filteredAlerts = alerts.filter(alert => {
    if (filter !== 'all' && alert.status !== filter) return false;
    if (severityFilter !== 'all' && alert.severity !== severityFilter) return false;
    return true;
  });

  const selectedPort = selectedAlert ? getPort(selectedAlert.portId) : null;

  const handleStatusChange = (newStatus: AlertStatus) => {
      if (!selectedAlert) return;
      
      if (newStatus === 'acknowledged') {
          acknowledgeAlert(selectedAlert.id, currentUser);
      } else {
          updateAlertStatus(selectedAlert.id, newStatus);
      }
      setSelectedAlert(prev => prev ? { ...prev, status: newStatus } : null);
  };

  return (
    <div className="flex h-full animate-in fade-in duration-500 relative overflow-hidden">
      
      {/* Main List Area */}
      <div className={clsx(
          "flex-1 flex flex-col p-6 md:p-8 space-y-6 transition-all duration-300",
          selectedAlert ? "w-2/3 pr-2" : "w-full"
      )}>
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white tracking-tight">System Events & Alerts</h1>
            
            <div className="flex gap-4">
                {/* Severity Filter */}
                <div className="flex items-center bg-surface border border-border rounded-lg p-1">
                    <button onClick={() => setSeverityFilter('all')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", severityFilter === 'all' ? "bg-surfaceHighlight text-white" : "text-text-muted")}>All Severities</button>
                    <button onClick={() => setSeverityFilter('critical')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", severityFilter === 'critical' ? "bg-danger/20 text-danger" : "text-text-muted")}>Critical</button>
                    <button onClick={() => setSeverityFilter('warning')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", severityFilter === 'warning' ? "bg-warning/20 text-warning" : "text-text-muted")}>Warning</button>
                </div>

                {/* Status Filter */}
                <div className="flex items-center bg-surface border border-border rounded-lg p-1">
                    <button onClick={() => setFilter('all')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", filter === 'all' ? "bg-surfaceHighlight text-white" : "text-text-muted")}>All</button>
                    <button onClick={() => setFilter('open')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", filter === 'open' ? "bg-surfaceHighlight text-white" : "text-text-muted")}>Open</button>
                    <button onClick={() => setFilter('in-progress')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", filter === 'in-progress' ? "bg-surfaceHighlight text-white" : "text-text-muted")}>In Progress</button>
                    <button onClick={() => setFilter('resolved')} className={clsx("px-3 py-1.5 rounded text-xs font-medium", filter === 'resolved' ? "bg-surfaceHighlight text-white" : "text-text-muted")}>Resolved</button>
                </div>
            </div>
        </div>

        <div className="bg-surface border border-border rounded-lg flex-1 overflow-hidden flex flex-col">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-border bg-surfaceHighlight/50 text-xs font-medium text-text-muted uppercase tracking-wider shrink-0">
                <div className="col-span-2">Time</div>
                <div className="col-span-1">Severity</div>
                <div className="col-span-1">Port</div>
                <div className="col-span-2">Driver</div>
                <div className="col-span-4">Description</div>
                <div className="col-span-2 text-right">Status</div>
            </div>

            {/* List */}
            <div className="overflow-y-auto divide-y divide-border/50">
                {filteredAlerts.length === 0 ? (
                <div className="p-8 text-center text-text-muted">
                    No alerts matching the current filter.
                </div>
                ) : (
                filteredAlerts.map((alert) => (
                    <div 
                        key={alert.id} 
                        onClick={() => setSelectedAlert(alert)}
                        className={clsx(
                            "grid grid-cols-12 gap-4 px-6 py-4 hover:bg-surfaceHighlight/30 transition-colors items-center cursor-pointer border-l-2",
                            selectedAlert?.id === alert.id ? "bg-surfaceHighlight/50 border-primary" : "border-transparent"
                        )}
                    >
                        <div className="col-span-2 text-sm text-text-secondary font-mono">
                            {new Date(alert.timestamp).toLocaleTimeString()}
                        </div>
                        <div className="col-span-1">
                            <span className={clsx(
                            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium uppercase border",
                            alert.severity === 'critical' ? "bg-danger/10 text-danger border-danger/20" : 
                            alert.severity === 'warning' ? "bg-warning/10 text-warning border-warning/20" : "bg-primary/10 text-primary border-primary/20"
                            )}>
                            {alert.severity}
                            </span>
                        </div>
                        <div className="col-span-1 font-mono text-white text-sm">
                            {alert.portId}
                        </div>
                        <div className="col-span-2 text-sm text-text-secondary truncate">
                            {alert.driver}
                        </div>
                        <div className="col-span-4 text-sm text-text-primary truncate">
                            {alert.message}
                        </div>
                        <div className="col-span-2 text-right flex justify-end">
                            {alert.status === 'open' && <span className="text-xs text-warning bg-warning/10 px-2 py-0.5 rounded">Active</span>}
                            {alert.status === 'acknowledged' && <span className="text-xs text-text-secondary bg-surfaceHighlight px-2 py-0.5 rounded">Ack'd</span>}
                            {alert.status === 'in-progress' && <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded">In Prog</span>}
                            {alert.status === 'resolved' && <span className="text-xs text-success bg-success/10 px-2 py-0.5 rounded">Resolved</span>}
                        </div>
                    </div>
                ))
                )}
            </div>
        </div>
      </div>

      {/* Detail Drawer */}
      <div className={clsx(
          "absolute top-0 right-0 h-full bg-surface border-l border-border shadow-2xl transition-transform duration-300 transform w-[400px] flex flex-col z-20",
          selectedAlert ? "translate-x-0" : "translate-x-full"
      )}>
          {selectedAlert && (
              <>
                <div className="p-6 border-b border-border flex items-start justify-between bg-surfaceHighlight/30">
                    <div>
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            {selectedAlert.severity === 'critical' ? <AlertTriangle className="text-danger" size={20} /> : <Info className="text-warning" size={20} />}
                            Alert Details
                        </h2>
                        <div className="text-xs text-text-muted mt-1 font-mono">{selectedAlert.id}</div>
                    </div>
                    <button onClick={() => setSelectedAlert(null)} className="text-text-muted hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Status Tracker */}
                    <div className="bg-surfaceHighlight/20 rounded p-4 border border-border/50">
                        <div className="text-xs text-text-muted uppercase font-semibold mb-2">Alert Lifecycle</div>
                        <div className="flex items-center justify-between text-[10px]">
                            <div className={clsx("flex flex-col items-center gap-1", selectedAlert.status !== 'open' ? "text-success" : "text-warning")}>
                                <div className="w-2 h-2 rounded-full bg-current"></div>
                                <span>Detected</span>
                            </div>
                            <div className="h-px flex-1 bg-border mx-2"></div>
                            <div className={clsx("flex flex-col items-center gap-1", 
                                (selectedAlert.status === 'acknowledged' || selectedAlert.status === 'in-progress' || selectedAlert.status === 'resolved') ? "text-success" : "text-text-muted")}>
                                <div className="w-2 h-2 rounded-full bg-current"></div>
                                <span>Ack</span>
                            </div>
                            <div className="h-px flex-1 bg-border mx-2"></div>
                            <div className={clsx("flex flex-col items-center gap-1", 
                                (selectedAlert.status === 'in-progress' || selectedAlert.status === 'resolved') ? "text-success" : "text-text-muted")}>
                                <div className="w-2 h-2 rounded-full bg-current"></div>
                                <span>Work</span>
                            </div>
                            <div className="h-px flex-1 bg-border mx-2"></div>
                            <div className={clsx("flex flex-col items-center gap-1", selectedAlert.status === 'resolved' ? "text-success" : "text-text-muted")}>
                                <div className="w-2 h-2 rounded-full bg-current"></div>
                                <span>Resolved</span>
                            </div>
                        </div>
                        
                        {selectedAlert.acknowledgedBy && (
                            <div className="mt-3 flex items-center gap-2 text-xs text-text-secondary bg-surfaceHighlight p-2 rounded">
                                <User size={12} />
                                <span>Acknowledged by <span className="text-white font-medium">{selectedAlert.acknowledgedBy}</span></span>
                                <span className="text-text-muted">•</span>
                                <Clock size={12} />
                                <span>{new Date(selectedAlert.acknowledgedAt || 0).toLocaleTimeString()}</span>
                            </div>
                        )}
                    </div>

                    {/* Metrics Section */}
                    <div>
                        <h3 className="text-xs text-text-muted uppercase font-semibold mb-3">Detected Signals</h3>
                        <div className="space-y-3">
                            {selectedAlert.metrics && Object.entries(selectedAlert.metrics).map(([key, value]) => (
                                <div key={key} className="bg-background/50 rounded border border-border/50 p-3">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm text-text-secondary">{key}</span>
                                        <span className="text-sm font-mono text-white font-medium">{value}</span>
                                    </div>
                                    {selectedPort && (
                                        <Sparkline 
                                            data={selectedPort.history} 
                                            dataKey={key.includes('RX') ? 'rx_power_dbm' : key.includes('Noise') ? 'noise_floor_db' : key.includes('SNR') ? 'snr_db' : 'vib_rms_g'} 
                                            color={key.includes('RX') ? '#3B82F6' : key.includes('Noise') ? '#8B5CF6' : '#10B981'} 
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recommendation */}
                    <div>
                        <h3 className="text-xs text-text-muted uppercase font-semibold mb-2">Recommendation</h3>
                        <div className="bg-primary/10 border border-primary/20 rounded p-4 text-sm text-primary-200">
                            {selectedAlert.driver === 'Contamination' && "Inspect and clean connector end-face using approved click-cleaner. Verify insertion loss."}
                            {selectedAlert.driver === 'Micro-bend' && "Check fiber routing for tight bends (<30mm radius) or physical pinching in cable trays."}
                            {selectedAlert.driver === 'Thermal drift' && "Verify module temperature and rack airflow. Check for hot-aisle containment leaks."}
                            {selectedAlert.driver === 'Vibration' && "Inspect rack mounting hardware and fan trays for excessive vibration. Reseat module."}
                            {selectedAlert.driver === 'None' && "Monitor port for further degradation."}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-border bg-surfaceHighlight/30 flex flex-col gap-3">
                    {selectedAlert.status === 'open' && (
                        <button 
                            onClick={() => handleStatusChange('acknowledged')}
                            className="w-full py-2 bg-surface border border-border hover:bg-surfaceHighlight text-white rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <CheckCircle size={16} /> Acknowledge Alert
                        </button>
                    )}
                    
                    {selectedAlert.status === 'acknowledged' && (
                        <button 
                            onClick={() => handleStatusChange('in-progress')}
                            className="w-full py-2 bg-primary hover:bg-primary/90 text-white rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <Loader2 size={16} className="animate-spin" /> Start Maintenance
                        </button>
                    )}

                    {selectedAlert.status === 'in-progress' && (
                        <button 
                            onClick={() => handleStatusChange('resolved')}
                            className="w-full py-2 bg-success hover:bg-success/90 text-white rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <CheckSquare size={16} /> Mark Resolved
                        </button>
                    )}
                    
                    <button 
                        onClick={() => navigate(`/port/${selectedAlert.portId}`)}
                        className="w-full py-2 bg-surfaceHighlight hover:bg-surfaceHighlight/80 text-white rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        Open Port Details <ArrowRight size={16} />
                    </button>
                </div>
              </>
          )}
      </div>
    </div>
  );
};

export default AlertsEvents;
