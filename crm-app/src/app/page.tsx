// crm-app/src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { UserTelemetry } from '../types/crm';
import DashboardTabs from '../DashboardTabs';

export default function CRMDashboard() {
  const [allUsers, setAllUsers] = useState<UserTelemetry[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserTelemetry[]>([]);
  const [companies, setCompanies] = useState<string[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'engagement' | 'contacts' | 'support' | 'mcp'>('engagement');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadCRMData() {
      try {
        const response = await fetch('/api/dashboard');
        const result = await response.json();
        
        if (result.success && result.users) {
          setAllUsers(result.users);
          const uniqueCompanies: string[] = Array.from(
            new Set(result.users.map((u: UserTelemetry) => u.company_name))
          );
          setCompanies(uniqueCompanies);
          if (uniqueCompanies.length > 0) {
            setSelectedCompany(uniqueCompanies[0]);
          }
        }
      } catch (err) {
        console.error("Failed to stream real-time telemetry:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCRMData();
  }, []);

  useEffect(() => {
    const matched = allUsers.filter(u => u.company_name === selectedCompany);
    setFilteredUsers(matched);
  }, [selectedCompany, allUsers]);

  const filteredCompanyList = companies.filter(company =>
    company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSeats = filteredUsers[0]?.contract_seats || 0;
  const activeUserCount = filteredUsers.length;
  const totalWeeklyLogins = filteredUsers.reduce((sum, u) => sum + (u.weekly_app_logins || 0), 0);
  const totalMonthlyLogins = filteredUsers.reduce((sum, u) => sum + (u.monthly_app_logins || 0), 0);
  const totalQuarterlyLogins = filteredUsers.reduce((sum, u) => sum + (u.quarterly_app_logins || 0), 0);
  const totalAnnualLogins = filteredUsers.reduce((sum, u) => sum + (u.annual_app_logins || 0), 0);
  const openTicketCount = filteredUsers.reduce((sum, u) => sum + (u.support_tickets_opened || 0), 0);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100 font-sans">
        <div className="text-amber-500 text-lg font-semibold animate-pulse uppercase tracking-widest">Streaming Olympus CRM Base...</div>
        <p className="text-xs text-slate-500 mt-2">Connecting to secure data endpoint</p>
      </div>
    );
  }

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* SIDEBAR */}
      <section className="w-80 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-wider text-amber-500 uppercase">Olympus CloudBase</h1>
          <p className="text-xs text-slate-400">Enterprise SaaS Portfolio Matrix</p>
          <div className="mt-4 relative">
            <input 
              type="text"
              placeholder="Search company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredCompanyList.map((company) => (
            <button
              key={company}
              onClick={() => setSelectedCompany(company)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                selectedCompany === company 
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              🏢 {company}
            </button>
          ))}
        </div>
      </section>

      {/* MAIN CONTENT AREA */}
      <section className="flex-1 flex flex-col overflow-hidden bg-slate-950">
        <header className="p-6 border-b border-slate-800 bg-slate-900/20 flex flex-col justify-between sm:flex-row sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">{selectedCompany}</h2>
            <div className="flex gap-4 items-center mt-1 text-sm text-slate-400">
              <span>Tier: <strong className="text-slate-200">{filteredUsers[0]?.account_tier || 'Growth'}</strong></span>
              <span>•</span>
              <span>Allocated Seats: <strong className="text-slate-200">{totalSeats}</strong></span>
            </div>
          </div>
        </header>

        <nav className="flex border-b border-slate-800 bg-slate-900/10 px-6">
          {(['engagement', 'contacts', 'support', 'mcp'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3.5 px-4 text-sm font-semibold border-b-2 uppercase tracking-wider transition-all ${
                activeTab === tab ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'mcp' ? 'Contract MCP Layer' : tab}
            </button>
          ))}
        </nav>

        {/* COMPONENT INJECTION FOR TABS LAYOUT */}
        <DashboardTabs 
          activeTab={activeTab}
          filteredUsers={filteredUsers}
          totalWeeklyLogins={totalWeeklyLogins}
          totalMonthlyLogins={totalMonthlyLogins}
          totalQuarterlyLogins={totalQuarterlyLogins}
          totalAnnualLogins={totalAnnualLogins}
          openTicketCount={openTicketCount}
          activeUserCount={activeUserCount}
          totalSeats={totalSeats}
        />
      </section>
    </main>
  );
}
