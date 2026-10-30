import React from 'react';
import { Activity } from 'lucide-react';

interface ServiceStatus {
  name: string;
  status: string;
  ping: string;
  type: string;
}

export const SystemHealthMonitor: React.FC = () => {
  const systemServices: ServiceStatus[] = [
    { name: 'Core API Gateway', status: 'Healthy', ping: '18ms', type: 'Backend' },
    { name: 'Routine Collision Detector', status: 'Running', ping: '12ms', type: 'Engine' },
    { name: 'Offline Sync Queue (Dexie IndexedDB)', status: 'Active', ping: '0ms', type: 'Client PWA' },
    { name: 'Attendance Sync Pipeline', status: 'Idle (Ready)', ping: '24ms', type: 'Worker' },
    { name: 'Admit Card Digital Signature', status: 'Operational', ping: '31ms', type: 'Security' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-700" />
          <h3 className="text-sm font-bold text-slate-900">
            System Health & Offline Sync Nodes
          </h3>
        </div>
        <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
          All Nodes Operational
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {systemServices.map(service => (
          <div key={service.name} className="p-2.5 bg-slate-50 border border-slate-200 rounded space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">{service.name}</span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold">{service.ping}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{service.type}</span>
              <span className="text-emerald-700 font-semibold">{service.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
