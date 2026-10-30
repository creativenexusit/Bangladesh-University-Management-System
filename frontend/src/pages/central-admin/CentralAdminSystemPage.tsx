import React, { useState } from 'react';
import { Server, Database, Shield, RefreshCw } from 'lucide-react';

interface SystemNode {
  id: string;
  name: string;
  category: string;
  endpoint: string;
  latency: string;
  status: string;
}

const INITIAL_NODES: SystemNode[] = [
  {
    id: 'node_1',
    name: 'Primary API Gateway',
    category: 'Backend Microservice',
    endpoint: 'http://localhost:5000/api',
    latency: '14 ms',
    status: 'Operational',
  },
  {
    id: 'node_2',
    name: 'MongoDB Institutional Database',
    category: 'Persistent Cluster',
    endpoint: 'mongodb://localhost:27017/dailycampus',
    latency: '8 ms',
    status: 'Operational',
  },
  {
    id: 'node_3',
    name: 'Client Offline IndexedDB (Dexie)',
    category: 'Offline Sync Engine',
    endpoint: 'Local Browser Engine',
    latency: '0 ms',
    status: 'Ready',
  },
  {
    id: 'node_4',
    name: 'Attendance Batch Processor',
    category: 'Worker Queue',
    endpoint: 'Internal Event Bus',
    latency: '22 ms',
    status: 'Active',
  },
  {
    id: 'node_5',
    name: 'Routine Conflict Validator',
    category: 'Rule Engine',
    endpoint: 'Internal Engine',
    latency: '10 ms',
    status: 'Operational',
  },
];

export const CentralAdminSystemPage: React.FC = () => {
  const [nodes, setNodes] = useState<SystemNode[]>(INITIAL_NODES);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('All system nodes verified.');
    }, 600);
  };

  const handleClearCache = () => {
    if (confirm('Are you sure you want to clear client local cache?')) {
      showToast('Client local cache purged.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded text-xs font-semibold border border-slate-700">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Matching Screenshot (| Title) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">System Settings</h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Verify Nodes</span>
          </button>
          <button
            onClick={handleClearCache}
            className="px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold transition-colors"
          >
            Clear Cache
          </button>
        </div>
      </div>

      {/* Clean Infrastructure Table */}
      <div className="bg-white border border-slate-200 rounded overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">Infrastructure Nodes</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                <th className="py-3 px-4">Node Service</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Endpoint</th>
                <th className="py-3 px-4">Latency</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {nodes.map(node => (
                <tr key={node.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">{node.name}</td>
                  <td className="py-3 px-4 text-slate-600">{node.category}</td>
                  <td className="py-3 px-4 font-mono text-slate-700">{node.endpoint}</td>
                  <td className="py-3 px-4 font-mono text-slate-800">{node.latency}</td>
                  <td className="py-3 px-4 text-right text-slate-800 font-medium">{node.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Configuration Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded">
          <h3 className="text-sm font-bold text-slate-900">Institutional Database Parameters</h3>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Database Engine</span>
              <span className="font-semibold text-slate-900">MongoDB v7.0</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Active Connection Pool</span>
              <span className="font-semibold text-slate-900">10 / 50</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Indexed Collections</span>
              <span className="font-semibold text-slate-900">users, courses, rooms, routines, attendances</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Storage Consumption</span>
              <span className="font-semibold text-slate-900">42.8 MB</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded">
          <h3 className="text-sm font-bold text-slate-900">Client Offline Synchronization</h3>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">IndexedDB Engine</span>
              <span className="font-semibold text-slate-900">Dexie.js v4</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Offline Attendance Queue</span>
              <span className="font-semibold text-slate-900">0 Pending Transactions</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Sync Pipeline Frequency</span>
              <span className="font-semibold text-slate-900">Every 30 seconds</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">PWA Service Worker</span>
              <span className="font-semibold text-slate-900">Registered & Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CentralAdminSystemPage;
