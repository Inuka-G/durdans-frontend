'use client';

import { useState, useMemo } from 'react';
import { MOCK_ACCESSION_LOGS, PRIORITY_COLORS, SAMPLE_STATUS_COLORS, formatStatusLabel } from '@/constants/sample-lifecycle';

const PAGE_SIZE = 8;
const ACTION_FILTERS = ['All Actions', 'VERIFIED', 'REJECTED'];

export default function AccessioningLogsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [actionFilter, setActionFilter] = useState('All Actions');
    const [currentPage, setCurrentPage] = useState(1);

    const filtered = useMemo(() => {
        return MOCK_ACCESSION_LOGS.filter((l) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || l.sampleId.toLowerCase().includes(q) || l.patientName.toLowerCase().includes(q) || l.pid.toLowerCase().includes(q);
            const matchesAction = actionFilter === 'All Actions' || l.action === actionFilter;
            return matchesSearch && matchesAction;
        });
    }, [searchQuery, actionFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const verified = MOCK_ACCESSION_LOGS.filter(l => l.action === 'VERIFIED').length;
    const rejected = MOCK_ACCESSION_LOGS.filter(l => l.action === 'REJECTED').length;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Accessioning Logs</h1>
                <p className="text-sm text-slate-500 mt-1">Audit trail of all sample accessioning actions.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-2"><span className="material-icons text-blue-600">history</span></div>
                    <p className="text-2xl font-bold text-slate-800">{MOCK_ACCESSION_LOGS.length}</p>
                    <p className="text-xs text-slate-500">Total Actions</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-2"><span className="material-icons text-emerald-600">check_circle</span></div>
                    <p className="text-2xl font-bold text-slate-800">{verified}</p>
                    <p className="text-xs text-slate-500">Verified</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center mb-2"><span className="material-icons text-red-600">cancel</span></div>
                    <p className="text-2xl font-bold text-slate-800">{rejected}</p>
                    <p className="text-xs text-slate-500">Rejected</p>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                <div className="p-4 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                        <div className="relative flex-1">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                            <input type="text" placeholder="Search sample ID, patient..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                        </div>
                        <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}>
                            {ACTION_FILTERS.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                        <button className="flex items-center gap-1.5 px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition-all">
                            <span className="material-icons text-base">download</span>Export
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Sample ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Test</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Priority</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Action</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">By</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr><td colSpan={8} className="text-center py-12 text-slate-400">No logs found</td></tr>
                            ) : paginated.map((log) => (
                                <tr key={log.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                    <td className="px-5 py-3 font-semibold text-primary">{log.sampleId}</td>
                                    <td className="px-4 py-3"><p className="font-medium text-slate-700">{log.patientName}</p><p className="text-xs text-slate-400">{log.pid}</p></td>
                                    <td className="px-4 py-3 text-slate-700">{log.testType}</td>
                                    <td className="px-4 py-3"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${PRIORITY_COLORS[log.priority]}`}>{log.priority}</span></td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${log.action === 'VERIFIED' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                            <span className="material-icons text-xs">{log.action === 'VERIFIED' ? 'check_circle' : 'cancel'}</span>{log.action}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${SAMPLE_STATUS_COLORS[log.status]}`}>{formatStatusLabel(log.status)}</span></td>
                                    <td className="px-4 py-3 text-slate-500 text-xs">{log.performedBy}</td>
                                    <td className="px-4 py-3 text-slate-500">{log.timestamp}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
                    <p>Showing {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
                    <div className="flex items-center gap-2">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><span className="material-icons text-base">chevron_left</span>Prev</button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => <button key={page} onClick={() => setCurrentPage(page)} className={`w-8 h-8 rounded-lg text-sm font-bold transition-colors ${currentPage === page ? 'bg-primary text-white shadow-sm' : 'border border-slate-200 hover:bg-slate-50 text-slate-600'}`}>{page}</button>)}
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next<span className="material-icons text-base">chevron_right</span></button>
                    </div>
                </div>
            </div>
        </div>
    );
}
