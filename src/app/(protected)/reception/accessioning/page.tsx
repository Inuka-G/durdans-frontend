'use client';

import { useState, useMemo } from 'react';
import { MOCK_RECEPTION_SAMPLES, MOCK_RECEPTION_STATS, PRIORITY_COLORS, SAMPLE_STATUS_COLORS, formatStatusLabel, TUBE_COLOR_MAP } from '@/constants/sample-lifecycle';

const PAGE_SIZE = 8;
const TEST_TYPES = ['All Test Types', 'Full Blood Count', 'Lipid Profile', 'Thyroid Panel', 'Urine Culture', 'HbA1c', 'Serum Electrolytes'];

export default function ReceptionAccessioningPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [testTypeFilter, setTestTypeFilter] = useState('All Test Types');
    const [currentPage, setCurrentPage] = useState(1);

    const filtered = useMemo(() => {
        return MOCK_RECEPTION_SAMPLES.filter((s) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || s.patient.name.toLowerCase().includes(q) || s.sampleId.toLowerCase().includes(q) || s.orderId.toLowerCase().includes(q);
            const matchesTestType = testTypeFilter === 'All Test Types' || s.testType.includes(testTypeFilter);
            return matchesSearch && matchesTestType;
        });
    }, [searchQuery, testTypeFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Sample Accessioning</h1>
                    <p className="text-sm text-slate-500 mt-1">Verify and receive samples delivered from phlebotomy stations.</p>
                </div>
                <button onClick={() => window.location.reload()} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-primary transition-all">
                    <span className="material-icons">refresh</span>
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {[
                    { label: 'Samples Pending', value: MOCK_RECEPTION_STATS.samplesPending, icon: 'assignment', color: 'blue', badge: '+10% vs last hr' },
                    { label: 'Urgent Samples', value: MOCK_RECEPTION_STATS.urgentSamples, icon: 'warning', color: 'orange', badge: 'Action needed' },
                    { label: 'Accepted Today', value: MOCK_RECEPTION_STATS.acceptedToday, icon: 'check_circle', color: 'emerald', badge: 'Shift Target: 80%' },
                    { label: 'Rejection Rate', value: MOCK_RECEPTION_STATS.rejectionRate, icon: 'cancel', color: 'red', badge: '-0.4% improvement' },
                ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                        <div className="flex items-center justify-between mb-2">
                            <div className={`w-10 h-10 rounded-xl bg-${s.color}-100 flex items-center justify-center`}>
                                <span className={`material-icons text-${s.color}-600`}>{s.icon}</span>
                            </div>
                            {s.badge && <span className={`text-[10px] font-bold text-${s.color}-600 bg-${s.color}-50 px-2 py-0.5 rounded-lg`}>{s.badge}</span>}
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{s.value}</p>
                        <p className="text-xs text-slate-500">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                <div className="p-4 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                        <div className="relative flex-1">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                            <input type="text" placeholder="Search Sample ID, Patient Name..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                        </div>
                        <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={testTypeFilter} onChange={(e) => { setTestTypeFilter(e.target.value); setCurrentPage(1); }}>
                            {TEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <button className="flex items-center gap-1.5 px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition-all">
                            <span className="material-icons text-base">filter_list</span>Filter
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Sample ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient Details</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Test Type</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Collection Time</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Tubes</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr><td colSpan={7} className="text-center py-12 text-slate-400">No samples match your search</td></tr>
                            ) : paginated.map((s) => (
                                <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                    <td className="px-5 py-3 font-semibold text-primary">{s.sampleId}</td>
                                    <td className="px-4 py-3"><p className="font-medium text-slate-700">{s.patient.name}</p><p className="text-xs text-slate-400">{s.patient.pid} • {s.patient.age}Y {s.patient.gender}</p></td>
                                    <td className="px-4 py-3 text-slate-700">{s.testType}</td>
                                    <td className="px-4 py-3 text-slate-500">{s.collectionTime}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-1">
                                            {s.tubeTypes.map((t) => <div key={t} className={`w-4 h-4 rounded-full ${TUBE_COLOR_MAP[t]} border border-white shadow-sm`} title={formatStatusLabel(t)} />)}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${SAMPLE_STATUS_COLORS[s.status]}`}>{formatStatusLabel(s.status)}</span></td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => alert(`Verified ${s.sampleId}`)} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors">
                                                <span className="material-icons text-sm mr-1 align-middle">verified</span>Verify
                                            </button>
                                            <button onClick={() => alert(`Rejected ${s.sampleId}`)} className="px-3 py-1.5 border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors">Reject</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {/* Recently verified */}
                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/40">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recently Verified</p>
                    <p className="text-xs text-slate-400 mt-1 italic">Verified samples will appear here</p>
                </div>
                {/* Pagination */}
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
