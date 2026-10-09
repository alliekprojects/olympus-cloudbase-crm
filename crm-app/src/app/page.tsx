// crm-app/src/app/page.tsx
'use client';

import { useState } from 'react';

export default function CRMDashboard() {
  // 1. UI State Controllers for Search & Tab Toggles
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'engagement' | 'contacts' | 'support' | 'mcp'>('engagement');
  const [selectedCompany, setSelectedCompany] = useState('Zeus Technologies, Inc.');

  // Hardcoded client sidebar list to render your 18 mythic companies visually
  const companies = [
    "Zeus Technologies, Inc.",
    "Poseidon Marine Systems, Inc.",
    "Athena Strategic Solutions, Inc.",
    "Apollo Innovations, Inc.",
    "Artemis Aerospace Corporation",
    "Hera Holdings, LLC"
  ];

  // Simple filter for the sidebar search bar
  const filteredCompanies = companies.filter(company => 
    company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      
      {/* 🏛️ LEFT COLUMN: SEARCH SIDEBAR */}
      <section className="w-80 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-wider text-amber-500 uppercase">Olympus CloudBase</h1>
          <p className="text-xs text-slate-400">Enterprise SaaS Portfolio Matrix</p>
          
          {/* Global Sidebar Search Input */}
          <div className="mt-4 relative">
            <input 
              type="text"
              placeholder="Search company or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        {/* Dynamic Company Feed */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredCompanies.map((company) => (
            <button
              key={company}
              onClick={() => setSelectedCompany(company)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                selectedCompany === company 
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              🏢 {company.replace('_', ' ')}
            </button>
          ))}
        </div>
      </section>

      {/* 🖥️ RIGHT COLUMN: MAIN WORKSPACE DISPLAY */}
      <section className="flex-1 flex flex-col overflow-hidden bg-slate-950">
        
        {/* Dynamic Client Top Header */}
        <header className="p-6 border-b border-slate-800 bg-slate-900/20 flex flex-col justify-between sm:flex-row sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">{selectedCompany}</h2>
            <p className="text-sm text-slate-400 mt-1">SaaS Contract Account Workspace</p>
          </div>
        </header>

        {/* 🗂️ THE FOUR PRIMARY DATA TABS MENU */}
        <nav className="flex border-b border-slate-800 bg-slate-900/10 px-6">
          {(['engagement', 'contacts', 'support', 'mcp'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3.5 px-4 text-sm font-semibold border-b-2 uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? 'border-amber-500 text-amber-500'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'mcp' ? 'Contract MCP Layer' : tab}
            </button>
          ))}
        </nav>

        {/* DYNAMIC TAB DISPLAY WORKSPACE */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {activeTab === 'engagement' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-200">📊 Telemetry Activity Engine</h3>
              <p className="text-sm text-slate-400">Timeline segmentation metrics will calculate here.</p>
              <div className="grid grid-cols-4 gap-4 mt-2">
                {['Weekly', 'Monthly', 'Quarterly', 'Annual'].map((period) => (
                  <div key={period} className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl hover:border-slate-700 transition-colors cursor-pointer">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{period} Logins</span>
                    <div className="text-2xl font-bold text-slate-200 mt-1">--</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contacts' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-200">👥 Corporate Identity Registry</h3>
              <p className="text-sm text-slate-400">User account listings grouped cleanly by role will map out here.</p>
            </div>
          )}

          {activeTab === 'support' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-200">⚠️ Account Friction Monitoring</h3>
              <p className="text-sm text-slate-400">Live ticket volumes and customer success flags will render here.</p>
            </div>
          )}

          {activeTab === 'mcp' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-200">📄 Contract Compliance Guardrail</h3>
              <p className="text-sm text-slate-400">Financial values extracted from your GitHub markdown files will populate here.</p>
            </div>
          )}

        </div>
      </section>
    </main>
  );
}
