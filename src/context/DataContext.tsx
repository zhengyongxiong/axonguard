import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { Port, Alert, SystemState, DataPoint, HealthStatus, PortMetadata, DriverType, AlertStatus } from '../types';

interface DataContextType extends SystemState {
  acknowledgeAlert: (id: string, engineerName: string) => void;
  updateAlertStatus: (id: string, status: AlertStatus) => void;
  getPort: (id: string) => Port | undefined;
  performMaintenance: (id: string, actionType: string, engineerName: string, notes?: string) => void;
  addPortNote: (id: string, engineerName: string, note: string) => void;
  earlyWarningActive: boolean;
  acknowledgeEarlyWarning: () => void;
  earlyWarningData: { portId: string; metrics: string[]; recommendedAction: string } | null;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const TOTAL_PORTS = 128;
// Tick rates
const UI_TICK_MS = 1000; // 1s
const FAST_DATA_TICK_MS = 2000; // 2s
const SLOW_DATA_TICK_MS = 10000; // 10s

// --- Helper Functions ---

const generateRandomMetadata = (index: number): PortMetadata => {
  const racks = ['A', 'B', 'C', 'D'] as const;
  const speeds = ['100G', '200G', '400G'] as const;
  const optics = ['QSFP56', 'QSFP-DD'] as const;
  
  return {
    rack: racks[Math.floor(index / 32)],
    row: (Math.floor(index / 4) % 8) + 1,
    link_speed: speeds[index % 3],
    optics_type: optics[index % 2],
    fiber_length_m: 2 + Math.floor(Math.random() * 28),
    baseline_profile_id: `profile-${index % 5}`
  };
};

const generateInitialDataPoint = (timestamp: number): DataPoint => {
  return {
    timestamp,
    rx_power_dbm: -5.0 + (Math.random() * 1 - 0.5),
    tx_power_dbm: 1.0 + (Math.random() * 0.5 - 0.25),
    snr_db: 30 + (Math.random() * 2),
    noise_floor_db: -55 + (Math.random() * 2),
    connector_temp_c: 30 + (Math.random() * 2),
    vib_rms_g: 0.03 + (Math.random() * 0.01),
  };
};

// --- Simulation Logic ---

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ports, setPorts] = useState<Port[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [earlyWarningActive, setEarlyWarningActive] = useState(false);
  const [earlyWarningData, setEarlyWarningData] = useState<{ portId: string; metrics: string[]; recommendedAction: string } | null>(null);
  const [fleetHealthHistory, setFleetHealthHistory] = useState<{ timestamp: number; stable: number; degrading: number; atRisk: number }[]>([]);

  // Refs for simulation loop
  const portsRef = useRef<Port[]>([]);
  const lastFastTickRef = useRef<number>(Date.now());
  const lastSlowTickRef = useRef<number>(Date.now());

  // Initialization
  useEffect(() => {
    const initialPorts: Port[] = Array.from({ length: TOTAL_PORTS }, (_, i) => {
      const id = `P${String(i + 1).padStart(3, '0')}`;
      const metadata = generateRandomMetadata(i);
      const now = Date.now();
      
      // Generate history (2 hours back for hourly, 20 mins for fast)
      const historyHourly: DataPoint[] = [];
      for (let j = 120; j >= 0; j--) { // 120 minutes
        historyHourly.push(generateInitialDataPoint(now - j * 60000));
      }

      const history: DataPoint[] = [];
      for (let j = 600; j >= 0; j--) { // 600 * 2s = 20 mins
        history.push(generateInitialDataPoint(now - j * 2000));
      }

      const initialBaseline = { ...history[history.length - 1] };

      // Set Scenario for specific ports (Demo Script)
      let activeScenario: 'none' | 'micro-bend' | 'contamination' | 'thermal-vib' | 'vibration' = 'none';
      if (id === 'P005') activeScenario = 'micro-bend';
      if (id === 'P035') activeScenario = 'contamination';
      if (id === 'P088') activeScenario = 'thermal-vib';
      if (id === 'P112') activeScenario = 'vibration';

      return {
        id,
        name: `Port ${id}`,
        metadata,
        status: 'stable',
        healthScore: 98,
        degradationIndex: 0.02,
        primaryDriver: 'None',
        driverConfidence: 0,
        history,
        historyHourly,
        riskFactors: [],
        maintenanceLogs: [],
        stats: {
            degradationEventsLast30Days: Math.floor(Math.random() * 5),
            maintenanceActionsLast30Days: Math.floor(Math.random() * 3),
            isRepeatedIssue: Math.random() > 0.8
        },
        simState: {
          baseline: initialBaseline,
          activeScenario,
          scenarioStartTime: now,
          scenarioProgress: 0
        }
      };
    });
    setPorts(initialPorts);
    portsRef.current = initialPorts;
    
    // Init health history
    const initialStats = { timestamp: Date.now(), stable: TOTAL_PORTS, degrading: 0, atRisk: 0 };
    setFleetHealthHistory(Array(20).fill(initialStats)); // Fill some history
  }, []);

  // Main Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      
      const shouldFastTick = now - lastFastTickRef.current >= FAST_DATA_TICK_MS;
      const shouldSlowTick = now - lastSlowTickRef.current >= SLOW_DATA_TICK_MS;

      if (!shouldFastTick) return;
      lastFastTickRef.current = now;

      // Update Ports
      const updatedPorts = portsRef.current.map(port => {
        const currentPoint = { ...port.history[port.history.length - 1] };
        
        // 1. Generate Next Point (Physics)
        // Basic Noise
        const noiseRx = (Math.random() - 0.5) * 0.02; 
        const noiseSnr = (Math.random() - 0.5) * 0.1;
        const noiseTemp = (Math.random() - 0.5) * 0.05;
        const noiseVib = (Math.random() - 0.5) * 0.002;

        let newRx = currentPoint.rx_power_dbm + noiseRx;
        let newSnr = currentPoint.snr_db + noiseSnr;
        let newTemp = currentPoint.connector_temp_c + noiseTemp;
        let newNoiseFloor = currentPoint.noise_floor_db + (Math.random() - 0.5) * 0.05;
        let newVib = port.simState.baseline.vib_rms_g + noiseVib;

        // 2. Scenario Injection
        const elapsedMin = (now - port.simState.scenarioStartTime) / 60000;
        let scenarioDriver: DriverType = 'None';
        let scenarioConf = 0;

        if (port.simState.activeScenario === 'micro-bend') {
            scenarioDriver = 'Micro-bend';
            scenarioConf = 0.85;
            if (elapsedMin > 1) {
                const intensity = Math.min(1, (elapsedMin - 1) / 20); // Slow ramp 20 min
                newRx -= 0.005 * intensity; // Slow drift down
                newNoiseFloor += 0.002 * intensity;
                newSnr -= 0.01 * intensity;
            }
        } else if (port.simState.activeScenario === 'contamination') {
            scenarioDriver = 'Contamination';
            scenarioConf = 0.92;
            if (elapsedMin > 2) {
                const intensity = Math.min(1, (elapsedMin - 2) / 15);
                newNoiseFloor += 0.01 * intensity;
                newSnr -= 0.03 * intensity;
                newRx -= 0.001 * intensity; // Less RX impact
            }
        } else if (port.simState.activeScenario === 'thermal-vib') {
             scenarioDriver = 'Thermal drift';
             scenarioConf = 0.78;
             const cycle = Math.sin((elapsedMin / 10) * 2 * Math.PI); // 10 min cycle
             newTemp += cycle * 0.02; 
             if (elapsedMin > 3) {
                 newTemp += 0.005; // Drift up
                 newVib += 0.001 * Math.min(1, (elapsedMin - 3)/15);
             }
        } else if (port.simState.activeScenario === 'vibration') {
             scenarioDriver = 'Vibration';
             scenarioConf = 0.88;
             if (elapsedMin > 5) {
                 const intensity = Math.min(1, (elapsedMin - 5) / 10);
                 newVib += 0.005 * intensity; // Rise significantly
                 newNoiseFloor += 0.005 * intensity; // Jitter
             }
        }

        // Constraints
        newRx = Math.min(-2, Math.max(-25, newRx));
        newSnr = Math.min(40, Math.max(0, newSnr));

        const nextPoint: DataPoint = {
            timestamp: now,
            rx_power_dbm: newRx,
            tx_power_dbm: currentPoint.tx_power_dbm,
            snr_db: newSnr,
            noise_floor_db: newNoiseFloor,
            connector_temp_c: newTemp,
            vib_rms_g: newVib
        };

        // 3. Update Histories
        const newHistory = [...port.history.slice(1), nextPoint];
        let newHistoryHourly = port.historyHourly;
        
        // Update hourly history only on slow tick
        if (shouldSlowTick) {
             newHistoryHourly = [...port.historyHourly.slice(1), nextPoint]; 
        }

        // 4. State Machine & Metrics
        // Calculate rolling stats (last 10 mins = 300 points @ 2s)
        const startWindow = newHistory[Math.max(0, newHistory.length - 300)];
        const endWindow = nextPoint;
        
        const rxDrop = startWindow.rx_power_dbm - endWindow.rx_power_dbm;
        const snrDrop = startWindow.snr_db - endWindow.snr_db;
        const noiseRise = endWindow.noise_floor_db - startWindow.noise_floor_db;
        const vibRise = (endWindow.vib_rms_g - startWindow.vib_rms_g) / startWindow.vib_rms_g;
        
        // Degradation Index (0-1)
        let degradation = 0;
        degradation += Math.max(0, rxDrop) * 0.4;
        degradation += Math.max(0, noiseRise) * 0.3;
        degradation += Math.max(0, snrDrop) * 0.2;
        degradation += Math.max(0, vibRise) * 0.1;
        degradation = Math.min(1, Math.max(0.00, degradation)); 

        // Smooth degradation
        const smoothedDegradation = port.degradationIndex * 0.9 + degradation * 0.1;

        let newStatus: HealthStatus = 'stable';
        const newRiskFactors: string[] = [];

        if (smoothedDegradation > 0.65) {
            newStatus = 'at-risk';
            newRiskFactors.push('Critical Degradation');
        } else if (smoothedDegradation > 0.35) {
            newStatus = 'degrading';
            newRiskFactors.push('Warning Threshold Exceeded');
        }

        // 5. Trigger Alerts
        // Logic: Trigger if status changes or if degradation spikes significantly
        // Only trigger new alert if there isn't already an active one for this port/driver?
        // For simplicity: Trigger on transition, but check if we already have an open alert.
        if (newStatus !== port.status) {
            const hasOpenAlert = alerts.some(a => a.portId === port.id && a.status === 'open');
            
            if (newStatus === 'degrading' && port.status === 'stable' && !hasOpenAlert) {
                const metricsStr = {
                    'RX Power': `${endWindow.rx_power_dbm.toFixed(2)} dBm (Δ ${-rxDrop.toFixed(2)})`,
                    'SNR': `${endWindow.snr_db.toFixed(2)} dB (Δ ${-snrDrop.toFixed(2)})`
                };
                addAlert(port.id, 'warning', `Degradation detected: ${scenarioDriver}`, scenarioDriver, metricsStr);
            } else if (newStatus === 'at-risk' && port.status !== 'at-risk') {
                 // Escalation?
                 const metricsStr = {
                    'RX Power': `${endWindow.rx_power_dbm.toFixed(2)} dBm (Δ ${-rxDrop.toFixed(2)})`,
                    'Noise Floor': `${endWindow.noise_floor_db.toFixed(2)} dB (Δ ${noiseRise.toFixed(2)})`
                };
                 addAlert(port.id, 'critical', `Critical risk: ${scenarioDriver}`, scenarioDriver, metricsStr);
            }
        }

        // 6. Early Warning Modal (Specific Demo Trigger)
        if (port.id === 'P035' && newStatus === 'degrading' && !earlyWarningActive && !earlyWarningData) {
             setEarlyWarningData({
                portId: 'P035',
                metrics: [
                    `Noise Floor: ${endWindow.noise_floor_db.toFixed(1)} dB (Δ +${noiseRise.toFixed(1)})`,
                    `SNR: ${endWindow.snr_db.toFixed(1)} dB (Δ -${snrDrop.toFixed(1)})`
                ],
                recommendedAction: 'Inspect connector cleanliness for contamination.'
             });
             setEarlyWarningActive(true);
        }

        return {
            ...port,
            status: newStatus,
            healthScore: Math.round(100 - smoothedDegradation * 100),
            degradationIndex: smoothedDegradation,
            history: newHistory,
            historyHourly: newHistoryHourly, // Only updated sometimes, but ref stays
            primaryDriver: scenarioDriver,
            driverConfidence: scenarioConf,
            riskFactors: newRiskFactors,
        };
      });

      setPorts(updatedPorts);
      portsRef.current = updatedPorts;

      // Update Fleet Health History (every slow tick approx)
      if (shouldSlowTick) {
          const stable = updatedPorts.filter(p => p.status === 'stable').length;
          const degrading = updatedPorts.filter(p => p.status === 'degrading').length;
          const atRisk = updatedPorts.filter(p => p.status === 'at-risk').length;
          
          setFleetHealthHistory(prev => [
              ...prev.slice(1), 
              { timestamp: now, stable, degrading, atRisk }
          ]);
      }

    }, UI_TICK_MS); // Check every 1s, but act on flags

    return () => clearInterval(interval);
  }, [alerts, earlyWarningActive, earlyWarningData]); // Added dependencies to capture state

  const addAlert = (portId: string, severity: 'warning' | 'critical', message: string, driver: DriverType, metrics?: Record<string, string>) => {
    const newAlert: Alert = {
      id: Date.now().toString() + Math.random().toString(),
      portId,
      severity,
      message,
      timestamp: Date.now(),
      status: 'open',
      driver,
      metrics
    };
    setAlerts(prev => [newAlert, ...prev].slice(0, 50));
  };

  const acknowledgeAlert = (id: string, engineerName: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { 
        ...a, 
        status: 'acknowledged', 
        acknowledgedBy: engineerName,
        acknowledgedAt: Date.now()
    } : a));
    
    // Also add a log to the port?
    // We need to find the portId for this alert
    const alert = alerts.find(a => a.id === id);
    if (alert) {
        addPortNote(alert.portId, engineerName, `Alert acknowledged: ${alert.message}`);
    }
  };
  
  const updateAlertStatus = (id: string, status: AlertStatus) => {
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const performMaintenance = (portId: string, actionType: string, engineerName: string, notes?: string) => {
    const portIndex = portsRef.current.findIndex(p => p.id === portId);
    if (portIndex === -1) return;

    const newPorts = [...portsRef.current];
    const p = newPorts[portIndex];
    const now = Date.now();

    // Log the action
    p.maintenanceLogs.unshift({
        id: Math.random().toString(),
        timestamp: now,
        action: actionType,
        outcome: 'Logged',
        technician: engineerName,
        notes: notes
    });

    // Logic: If action is "Cleaning" or "Replacement", we reset the simulation (Fix)
    if (actionType.includes('Cleaning') || actionType.includes('Replacement') || actionType.includes('Reset')) {
        p.simState.activeScenario = 'none'; 
        // Snap values back to healthy baseline
        const healthyPoint: DataPoint = {
            timestamp: now,
            rx_power_dbm: -5.0,
            tx_power_dbm: 1.0,
            snr_db: 30.0,
            noise_floor_db: -55.0,
            connector_temp_c: 30.0,
            vib_rms_g: 0.03
        };
        
        p.history[p.history.length - 1] = healthyPoint;
        p.status = 'stable';
        p.degradationIndex = 0.0;
        p.healthScore = 100;
        p.primaryDriver = 'None';
        
        p.maintenanceLogs.unshift({
            id: Math.random().toString(),
            timestamp: now + 100,
            action: 'System Verification',
            outcome: 'Signal metrics restored to baseline',
            technician: 'System'
        });
        
        // Also resolve any open alerts for this port
        setAlerts(prev => prev.map(a => a.portId === portId && a.status !== 'resolved' ? { ...a, status: 'resolved' } : a));
    } else {
        // Just an inspection or monitoring log, don't fix yet
        // Maybe change alert status to In Progress?
        setAlerts(prev => prev.map(a => a.portId === portId && a.status === 'acknowledged' ? { ...a, status: 'in-progress' } : a));
    }

    setPorts(newPorts);
    portsRef.current = newPorts;
  };

  const addPortNote = (portId: string, engineerName: string, note: string) => {
      const portIndex = portsRef.current.findIndex(p => p.id === portId);
      if (portIndex === -1) return;
      
      const newPorts = [...portsRef.current];
      newPorts[portIndex].maintenanceLogs.unshift({
          id: Math.random().toString(),
          timestamp: Date.now(),
          action: 'Note',
          outcome: 'Logged',
          technician: engineerName,
          notes: note
      });
      setPorts(newPorts);
      portsRef.current = newPorts;
  };

  const acknowledgeEarlyWarning = () => {
    setEarlyWarningActive(false);
  };

  const getPort = (id: string) => ports.find(p => p.id === id);

  const stats = {
    totalPorts: TOTAL_PORTS,
    degradingPorts: ports.filter(p => p.status === 'degrading').length,
    atRiskPorts: ports.filter(p => p.status === 'at-risk').length,
    systemStatus: (ports.some(p => p.status === 'at-risk') ? 'critical' : ports.some(p => p.status === 'degrading') ? 'attention' : 'normal') as 'normal' | 'attention' | 'critical',
    ports,
    alerts,
    earlyWarningActive,
    earlyWarningData,
    fleetHealthHistory
  };

  return (
    <DataContext.Provider value={{ ...stats, acknowledgeAlert, updateAlertStatus, getPort, performMaintenance, addPortNote, acknowledgeEarlyWarning, earlyWarningData }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
