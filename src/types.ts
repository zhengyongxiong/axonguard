export type HealthStatus = 'stable' | 'degrading' | 'at-risk';
export type DriverType = 'Micro-bend' | 'Contamination' | 'Thermal drift' | 'Vibration' | 'None';
export type AlertStatus = 'open' | 'acknowledged' | 'in-progress' | 'resolved';

export interface PortMetadata {
  rack: 'A' | 'B' | 'C' | 'D';
  row: number; // 1-8
  link_speed: '100G' | '200G' | '400G';
  optics_type: 'QSFP56' | 'QSFP-DD';
  fiber_length_m: number; // 2-30m
  baseline_profile_id: string;
}

export interface DataPoint {
  timestamp: number;
  rx_power_dbm: number;
  tx_power_dbm: number;
  snr_db: number;
  noise_floor_db: number;
  connector_temp_c: number;
  vib_rms_g: number;
  // Derived/Internal
  drift_slope?: number;
}

export interface MaintenanceLog {
  id: string;
  timestamp: number;
  action: string; // "Acknowledged", "Inspection", "Cleaning", "Monitoring", "Note"
  outcome: string;
  technician: string;
  notes?: string;
}

export interface PortStats {
  degradationEventsLast30Days: number;
  maintenanceActionsLast30Days: number;
  isRepeatedIssue: boolean;
}

export interface Port {
  id: string;
  name: string;
  metadata: PortMetadata;
  status: HealthStatus;
  healthScore: number; // 0-100
  degradationIndex: number; // 0.00 - 1.00
  
  // Root Cause Analysis
  primaryDriver: DriverType;
  driverConfidence: number; // 0.0 - 1.0
  
  // Data
  history: DataPoint[]; // High res (last 10-20 mins)
  historyHourly: DataPoint[]; // Low res (last 24 hours, aggregated)
  
  riskFactors: string[];
  maintenanceLogs: MaintenanceLog[];
  stats: PortStats;
  
  // Simulation Internal State
  simState: {
    baseline: DataPoint;
    activeScenario: 'none' | 'micro-bend' | 'contamination' | 'thermal-vib' | 'vibration';
    scenarioStartTime: number;
    scenarioProgress: number; // 0-1
  };
}

export interface Alert {
  id: string;
  portId: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: number;
  status: AlertStatus;
  driver: DriverType;
  metrics?: {
    [key: string]: string; // e.g. "rx_power: -12.4dBm (Δ -1.2)"
  };
  acknowledgedBy?: string;
  acknowledgedAt?: number;
  owner?: string;
}

export interface SystemState {
  ports: Port[];
  alerts: Alert[];
  totalPorts: number;
  degradingPorts: number;
  atRiskPorts: number;
  systemStatus: 'normal' | 'attention' | 'critical';
  fleetHealthHistory: { timestamp: number; stable: number; degrading: number; atRisk: number }[];
}
