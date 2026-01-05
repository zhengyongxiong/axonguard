import React from 'react';
import { AlertTriangle, Activity, UserCheck } from 'lucide-react';
import { useData } from '../context/DataContext';

interface WarningModalProps {
  isOpen: boolean;
  onAcknowledge: () => void;
  data: {
    portId: string;
    metrics: string[];
    recommendedAction: string;
  } | null;
}

const WarningModal: React.FC<WarningModalProps> = ({ isOpen, onAcknowledge, data }) => {
  const { acknowledgeAlert, alerts } = useData();
  
  if (!isOpen || !data) return null;

  const handleAcknowledge = () => {
      // Find the corresponding alert ID if possible, or just log a general ack
      // In our simulation, the early warning modal is triggered by P035's condition.
      // We should find the alert for P035.
      const alert = alerts.find(a => a.portId === data.portId && a.status === 'open');
      if (alert) {
          acknowledgeAlert(alert.id, 'Alex Chen');
      }
      onAcknowledge();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-[2px] animate-in fade-in duration-300">
      <div className="bg-surface border border-warning/30 rounded-lg shadow-2xl max-w-md w-full p-6 relative animate-in zoom-in-95 duration-300">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-warning/50 via-warning to-warning/50"></div>
        
        <div className="flex items-start gap-4">
           <div className="p-3 bg-warning/10 rounded-full shrink-0">
              <AlertTriangle className="w-6 h-6 text-warning" />
           </div>
           <div>
              <h3 className="text-lg font-bold text-white mb-1">Early Warning Detected</h3>
              <p className="text-sm text-text-muted mb-4">
                 Predictive analysis has identified a developing issue on Port <span className="text-text-primary font-mono font-bold">{data.portId}</span>.
              </p>
              
              <div className="bg-background/50 rounded p-3 border border-border/50 mb-4">
                 <div className="text-xs text-text-muted uppercase mb-2">Detected Signals</div>
                 <ul className="space-y-1">
                    {data.metrics.map((metric, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                            <Activity size={14} className="text-warning" />
                            {metric}
                        </li>
                    ))}
                 </ul>
              </div>

              <div className="mb-6">
                 <div className="text-xs text-text-muted uppercase mb-1">Recommended Action</div>
                 <p className="text-sm text-white font-medium">{data.recommendedAction}</p>
              </div>

              <div className="flex justify-end gap-3">
                 <button 
                   onClick={handleAcknowledge}
                   className="flex items-center gap-2 px-4 py-2 bg-warning/10 hover:bg-warning/20 text-warning border border-warning/20 rounded transition-colors text-sm font-medium"
                 >
                    <UserCheck size={16} /> Acknowledge as Alex Chen
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default WarningModal;
