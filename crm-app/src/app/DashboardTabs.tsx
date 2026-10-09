// crm-app/src/app/DashboardTabs.tsx
'use client';

import { UserTelemetry } from '../types/crm';

interface TabsProps {
  activeTab: 'engagement' | 'contacts' | 'support' | 'mcp';
  filteredUsers: UserTelemetry[];
  totalWeeklyLogins: number;
  totalMonthlyLogins: number;
  totalQuarterlyLogins: number;
  totalAnnualLogins: number;
  openTicketCount: number;
  activeUserCount: number;
  totalSeats: number;
}

export default function DashboardTabs({
  activeTab,
  filteredUsers,
  totalWeeklyLogins,
  totalMonthlyLogins,
  totalQuarterlyLogins,
  totalAnnualLogins,
  openTicketCount,
  activeUserCount,
  totalSeats,
}: TabsProps) {
  return (
    <div className="flex-1 overflow-y-auto p-6">
      {activeTab === 'engagement' && (
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Weekly Logins', val: totalWeeklyLogins },
              { label: 'Monthly Logins', val: totalMonthlyLogins },
              { label: 'Quarterly Logins', val: totalQuarterlyLogins },
              { label: 'Annual Logins', val: totalAnnualLogins }
            ].map((period) => (
              <div key={period.label} className="bg-slate-900/40 border border-slate-800 p-5 rounded-xl">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{period.label}</span>
                <div className="text-3xl font-bold text-amber-500 mt-1">{period.val.toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div className="border border-slate-800 bg-slate-900/20 rounded-xl overflow-hidden mt-6">
            <div className="p-4 bg-slate-900/50 border-b border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400">User Activity Logs</div>
            <div className="divide-y divide-slate-800/60 max-h-96 overflow-y-auto">
              {filteredUsers.map((user) => (
                <div key={user.user_id} className="p-4 flex justify-between items-center text-sm">
                  <div>
                    <strong className="text-slate-200">{user.first_name}</strong>
                    <span className="text-xs text-slate-500 block">{user.email}</span>
                  </div>
                  <div className="flex gap-6 text-slate-400 text-xs font-mono">
                    <span>W: <strong className="text-slate-200">{user.weekly_app_logins}</strong></span>
                    <span>M: <strong className="text-slate-200">{user.monthly_app_logins}</strong></span>
                    <span>Q: <strong className="text-slate-200">{user.quarterly_app_logins}</strong></span>
                    <span>A: <strong className="text-slate-200">{user.annual_app_logins}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'contacts' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-slate-200">👥 Corporate Identity Registry</h3>
          <p className="text-sm text-slate-400 font-mono">Active Seats Under License: {activeUserCount} / {totalSeats}</p>
          <div className="grid grid-cols-2 gap-4 mt-2">
            {filteredUsers.map((user) => (
              <div key={user.user_id} className="bg-slate-900/20 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-200 text-base">{user.first_name}</h4>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                      user.user_role === 'Executive Stakeholder' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                      user.user_role === 'POC' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-slate-800 text-slate-400'
                    }`}>{user.user_role}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">{user.email}</p>
                </div>
                <div className="text-xs text-slate-600 mt-4 uppercase font-mono">ID: {user.user_id}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-slate-200">⚠️ Account Friction Monitoring</h3>
          <p className="text-sm text-slate-400">Total Unresolved Tickets: <strong className="text-red-400">{openTicketCount}</strong></p>
          <div className="bg-slate-900/20 border border-slate-800 rounded-xl p-6 mt-4">
            <div className="flex items-center gap-3">
              <div className={`h-3 w-3 rounded-full ${openTicketCount > 10 ? 'bg-red-500 animate-pulse' : openTicketCount > 0 ? 'bg-amber-500' : 'bg-green-500'}`} />
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                Account Health Index: {openTicketCount > 10 ? 'CRITICAL DISRUPTION' : openTicketCount > 0 ? 'STABLE ATTENTION REQUIRED' : 'HEALTHY ACCELERATION'}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'mcp' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-slate-200">📄 Contract Compliance Guardrail</h3>
          <p className="text-sm text-slate-400">Static metadata parsed out from repository markdown trees will inject here.</p>
        </div>
      )}
    </div>
  );
}
