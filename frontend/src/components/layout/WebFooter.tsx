import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import { Globe, Calendar, DoorOpen, Radio, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export const WebFooter: React.FC = () => {
  const navigate = useNavigate();

  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                <BrandLogo className="w-full h-full object-contain" alt="Bangladesh University Logo" />
              </div>
              <div>
                <span className="text-base font-extrabold text-slate-900 tracking-tight">DailyCampus</span>
                <span className="ml-1.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-50 text-red-700 font-bold border border-red-100">
                  BU
                </span>
                <p className="text-[11px] text-slate-500">Academic Operating System</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Unified digital campus platform connecting students, faculty, department heads, and administration with offline-ready tools.
            </p>
          </div>

          {/* Col 2: Portals */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider mb-3">
              Campus Portals
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <button onClick={() => navigate('/')} className="hover:text-red-700 transition-colors">
                  Common Campus Hub
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/student')} className="hover:text-red-700 transition-colors">
                  Student Portal
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/teacher')} className="hover:text-red-700 transition-colors">
                  Teacher / Faculty Portal
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/deptment/cse')} className="hover:text-red-700 transition-colors">
                  Department Coordinator (CSE)
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/admin')} className="hover:text-red-700 transition-colors">
                  Administration (Central)
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Academic Resources */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider mb-3">
              Academic Services
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <button onClick={() => navigate('/')} className="hover:text-red-700 transition-colors">
                  Public Class Routine
                </button>
              </li>
              <li className="flex items-center gap-1.5">
                <DoorOpen className="w-3.5 h-3.5 text-slate-400" />
                <button onClick={() => navigate('/')} className="hover:text-red-700 transition-colors">
                  Vacant Classrooms & Labs
                </button>
              </li>
              <li className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-slate-400" />
                <button onClick={() => navigate('/')} className="hover:text-red-700 transition-colors">
                  Official Notices & Circulars
                </button>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                <button onClick={() => navigate('/login')} className="hover:text-red-700 transition-colors">
                  Account Sign In
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Campus Contact */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider mb-3">
              University Helpdesk
            </h4>
            <div className="space-y-2 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                <span>support@dailycampus.edu</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                <span>IT Support Desk: Ext 402</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                <span>Ground Floor, Academic Block A</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 Bangladesh University • DailyCampus Academic System. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Spring 2026 Session Active</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
