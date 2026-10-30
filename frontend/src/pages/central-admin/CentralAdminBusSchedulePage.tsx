import React, { useState, useEffect, useMemo } from 'react';
import {
  BusScheduleItem,
  getAdminBusSchedules,
  saveAdminBusSchedule,
  deleteAdminBusSchedule,
} from '../../features/admin/adminEntityStore';
import { Plus, Search, Edit3, Trash2, Phone, X, LayoutGrid, Table } from 'lucide-react';

export const CentralAdminBusSchedulePage: React.FC = () => {
  const [buses, setBuses] = useState<BusScheduleItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BusScheduleItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [formBusNumber, setFormBusNumber] = useState('');
  const [formRouteTitle, setFormRouteTitle] = useState('');
  const [formDepartureTime, setFormDepartureTime] = useState('07:30 AM');
  const [formStopsText, setFormStopsText] = useState('');
  const [formDriverName, setFormDriverName] = useState('');
  const [formDriverPhone, setFormDriverPhone] = useState('');
  const [formStatus, setFormStatus] = useState<BusScheduleItem['status']>('ACTIVE');

  const loadBuses = () => {
    setBuses(getAdminBusSchedules());
  };

  useEffect(() => {
    loadBuses();
    const handleUpdate = () => loadBuses();
    window.addEventListener('campus_admin_store_updated', handleUpdate);
    return () => window.removeEventListener('campus_admin_store_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredBuses = useMemo(() => {
    return buses.filter(b => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        b.busNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.routeTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.stops.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = selectedStatus === 'ALL' || b.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [buses, searchQuery, selectedStatus]);

  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setFormBusNumber(`BU-Bus-${buses.length + 1}`);
    setFormRouteTitle('');
    setFormDepartureTime('07:30 AM');
    setFormStopsText('Campus Gate 1, Mirpur 10, Farmgate');
    setFormDriverName('');
    setFormDriverPhone('+880 1711-000000');
    setFormStatus('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: BusScheduleItem) => {
    setEditingItem(item);
    setFormBusNumber(item.busNumber);
    setFormRouteTitle(item.routeTitle);
    setFormDepartureTime(item.departureTime);
    setFormStopsText(item.stops.join(', '));
    setFormDriverName(item.driverName);
    setFormDriverPhone(item.driverPhone);
    setFormStatus(item.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBusNumber.trim() || !formRouteTitle.trim() || !formDriverName.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    const stopsList = formStopsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    saveAdminBusSchedule({
      ...(editingItem ? { id: editingItem.id } : {}),
      busNumber: formBusNumber.trim(),
      routeTitle: formRouteTitle.trim(),
      departureTime: formDepartureTime.trim(),
      stops: stopsList.length > 0 ? stopsList : ['Campus Gate 1'],
      driverName: formDriverName.trim(),
      driverPhone: formDriverPhone.trim(),
      status: formStatus,
    });

    setIsModalOpen(false);
    showToast(editingItem ? 'Bus schedule updated.' : 'New bus schedule registered.');
  };

  const handleDelete = (id: string) => {
    deleteAdminBusSchedule(id);
    setDeleteConfirmId(null);
    showToast('Bus schedule removed.');
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded text-xs font-semibold border border-slate-700">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Matching Screenshot (| Title) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#990000] tracking-tight">Campus Bus Schedules</h1>
          <div className="h-0.5 w-12 bg-[#990000] mt-1" />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white border border-slate-200 rounded p-0.5">
            <button
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors ${
                viewMode === 'table' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <Table className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors ${
                viewMode === 'cards' ? 'bg-[#990000] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs font-semibold transition-colors bg-[#990000] hover:bg-[#7a0000] text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add Bus Route</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by bus number, route, stop, driver..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded text-xs focus:outline-none focus:border-[#990000]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded text-xs font-medium text-slate-700 focus:outline-none focus:border-[#990000]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DELAYED">DELAYED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Bus List */}
      {filteredBuses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded p-12 text-center">
          <div className="text-base font-bold text-slate-800">No bus schedules found</div>
          <div className="text-xs text-slate-500 mt-1">Try refining your filter or add a new bus route.</div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border border-slate-200 rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                  <th className="py-3 px-4">Bus / Vehicle</th>
                  <th className="py-3 px-4">Route Title</th>
                  <th className="py-3 px-4">Departure</th>
                  <th className="py-3 px-4">Key Stops</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4">Driver Contact</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBuses.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#990000]">{item.busNumber}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{item.routeTitle}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{item.departureTime}</td>
                    <td className="py-3 px-4 text-slate-700">
                      <div className="max-w-[200px] truncate">{item.stops.join(' → ')}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-medium">{item.driverName}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{item.driverPhone}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.status}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-700 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBuses.map(item => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 border-l-4 border-l-[#990000] p-4 rounded flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs font-bold text-[#990000]">{item.busNumber}</span>
                  <span className="text-xs font-medium text-slate-800">{item.status}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-1">{item.routeTitle}</h3>
                <div className="font-mono text-xs font-bold text-slate-800 mt-1">
                  Departs: {item.departureTime}
                </div>
                <div className="text-xs text-slate-600 mt-2">
                  Stops: {item.stops.join(' • ')}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-700">
                  <div className="font-semibold">{item.driverName}</div>
                  <div className="flex items-center gap-1.5 text-slate-600 font-mono mt-0.5">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{item.driverPhone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEditModal(item)}
                  className="px-2.5 py-1 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteConfirmId(item.id)}
                  className="px-2.5 py-1 border border-red-200 text-red-700 rounded text-xs font-semibold hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded p-6 max-w-sm w-full">
            <h3 className="text-base font-bold text-slate-900">Confirm Route Removal</h3>
            <div className="text-xs text-slate-600 mt-2">
              Are you sure you want to remove this bus schedule?
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-3 py-1.5 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold"
              >
                Delete Bus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Bus Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white border border-slate-200 rounded max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                {editingItem ? 'Edit Bus Schedule' : 'Register New Bus Route'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bus Number / Code *</label>
                  <input
                    type="text"
                    required
                    value={formBusNumber}
                    onChange={e => setFormBusNumber(e.target.value)}
                    placeholder="e.g. BU-Bus-01 (Padma)"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Departure Time *</label>
                  <input
                    type="text"
                    required
                    value={formDepartureTime}
                    onChange={e => setFormDepartureTime(e.target.value)}
                    placeholder="e.g. 07:30 AM"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Route Title *</label>
                <input
                  type="text"
                  required
                  value={formRouteTitle}
                  onChange={e => setFormRouteTitle(e.target.value)}
                  placeholder="e.g. Campus ⇄ Mirpur-10 & Farmgate"
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Stops (Comma separated)</label>
                <input
                  type="text"
                  value={formStopsText}
                  onChange={e => setFormStopsText(e.target.value)}
                  placeholder="e.g. Mirpur 10, Kazipara, Farmgate, Campus Gate 1"
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Name *</label>
                  <input
                    type="text"
                    required
                    value={formDriverName}
                    onChange={e => setFormDriverName(e.target.value)}
                    placeholder="e.g. Md. Alamgir Hossain"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Phone</label>
                  <input
                    type="text"
                    value={formDriverPhone}
                    onChange={e => setFormDriverPhone(e.target.value)}
                    placeholder="e.g. +880 1711-234567"
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fleet Status</label>
                <select
                  value={formStatus}
                  onChange={e => setFormStatus(e.target.value as BusScheduleItem['status'])}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#990000]"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DELAYED">DELAYED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#990000] hover:bg-[#7a0000] text-white rounded text-xs font-semibold"
                >
                  {editingItem ? 'Save Changes' : 'Register Bus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralAdminBusSchedulePage;
