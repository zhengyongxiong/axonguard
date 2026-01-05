import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutGrid, AlertTriangle } from 'lucide-react';
import { useData } from '../context/DataContext';
import WarningModal from './WarningModal';
import clsx from 'clsx';

const Layout: React.FC = () => {
  const { systemStatus, earlyWarningActive, acknowledgeEarlyWarning, earlyWarningData } = useData();
  const location = useLocation();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background text-text-primary font-sans overflow-hidden">
      {/* Top Header - Engineering/NOC Style */}
      <header className="h-14 border-b border-border bg-surface flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="AxonGuard" className="w-6 h-6 object-contain" />
            <span className="text-xl font-bold tracking-tight text-white">AxonGuard</span>
          </div>
          <span className="hidden md:block h-4 w-px bg-border mx-2"></span>
          <span className="hidden md:block text-sm text-text-muted tracking-wide uppercase">Fiber Physical Layer Health Monitoring</span>
        </div>

        <div className="flex items-center gap-8">
           {/* Live Clock & Mode */}
           <div className="flex flex-col items-end">
              <div className="font-mono text-xl text-white font-medium tracking-widest leading-none">
                {currentTime.toLocaleTimeString('en-US', { hour12: false })}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                </span>
                <span className="text-[10px] uppercase tracking-wider text-success font-medium">Live Monitoring</span>
              </div>
           </div>

           <div className="w-px h-8 bg-border"></div>

           {/* System State Indicator */}
           <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-surfaceHighlight border border-border">
              <div className={clsx(
                "w-2.5 h-2.5 rounded-full animate-pulse",
                systemStatus === 'normal' ? "bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-warning shadow-[0_0_8px_rgba(245,158,11,0.5)]"
              )}></div>
              <span className={clsx(
                "text-xs font-medium uppercase tracking-wider",
                systemStatus === 'normal' ? "text-success" : "text-warning"
              )}>
                {systemStatus === 'normal' ? 'System Nominal' : 'Attention Required'}
              </span>
           </div>
           
           <div className="text-xs text-text-muted font-mono hidden lg:block">
             FiberScope-X Team
           </div>
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation (Slim) */}
        <nav className="w-16 md:w-64 bg-surface border-r border-border flex flex-col py-6 shrink-0 transition-all duration-300">
           <div className="flex flex-col gap-2 px-3">
              <NavItem to="/" icon={<LayoutGrid size={20} />} label="System Overview" active={location.pathname === '/'} />
              {/* Note: Port Analysis is usually accessed via clicking a port, but we can have a direct link to a default or search */}
              <div className="my-2 border-t border-border/50 mx-2"></div>
              <NavItem to="/alerts" icon={<AlertTriangle size={20} />} label="Alerts & Events" active={location.pathname === '/alerts'} />
           </div>
           
           <div className="mt-auto px-6 py-4">
              <div className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Version</div>
              <div className="text-xs font-mono text-text-secondary">v2.4.1-RC</div>
           </div>
        </nav>

        {/* Content Area */}
        <main className="flex-1 overflow-auto bg-background relative">
           <Outlet />
        </main>
      </div>

      {/* Global Warning Modal */}
      <WarningModal isOpen={earlyWarningActive} onAcknowledge={acknowledgeEarlyWarning} data={earlyWarningData} />
    </div>
  );
};

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string; active?: boolean }> = ({ to, icon, label, active }) => (
  <NavLink to={to} className={({ isActive }) => clsx(
    "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 group",
    isActive 
      ? "bg-primary/10 text-primary border-l-2 border-primary" 
      : "text-text-secondary hover:text-white hover:bg-surfaceHighlight"
  )}>
    <span className={clsx("transition-colors", active ? "text-primary" : "text-text-muted group-hover:text-white")}>
      {icon}
    </span>
    <span className="hidden md:block text-sm font-medium">{label}</span>
  </NavLink>
);

export default Layout;
