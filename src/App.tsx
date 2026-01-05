import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import Layout from './components/Layout';
import SystemOverview from './pages/SystemOverview';
import PortAnalysis from './pages/PortAnalysis';
import AlertsEvents from './pages/AlertsEvents';

function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<SystemOverview />} />
            <Route path="port/:id" element={<PortAnalysis />} />
            <Route path="alerts" element={<AlertsEvents />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
