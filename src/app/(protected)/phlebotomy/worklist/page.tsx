'use client';

import { useState, useMemo } from 'react';
import { MOCK_PHLEBOTOMY_WORKLIST, MOCK_PHLEBOTOMY_STATS, PRIORITY_COLORS, TUBE_COLOR_MAP, formatStatusLabel } from '@/constants/sample-lifecycle';

const PAGE_SIZE = 8;

export default function PhlebotomyWorklistPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);

    const filtered = useMemo(() => {
        return MOCK_PHLEBOTOMY_WORKLIST.filter((s) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || s.patient.name.toLowerCase().includes(q) || s.patient.pid.toLowerCase().includes(q) || s.orderId.toLowerCase().includes(q);
            const matchesPriority = priorityFilter === 'ALL' || s.priority === priorityFilter;
            return matchesSearch && matchesPriority;
        });
    }, [searchQuery, priorityFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Ready for Sample Collection</h1>
                <p className="text-sm text-slate-500 mt-1">Manage pending laboratory collection orders and patient queues.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {[
                    { label: 'Pending Collections', value: MOCK_PHLEBOTOMY_STATS.pendingCollections, icon: 'assignment', color: 'blue' },
                    { label: 'Urgent Samples', value: MOCK_PHLEBOTOMY_STATS.urgentSamples, icon: 'warning', color: 'orange', badge: 'Action needed' },
                    { label: 'Collected Today', value: MOCK_PHLEBOTOMY_STATS.collectedToday, icon: 'check_circle', color: 'emerald', badge: 'Shift Target: 80%' },
                    { label: 'Rejections', value: MOCK_PHLEBOTOMY_STATS.rejections, icon: 'cancel', color: 'red', badge: '-0.4% improvement' },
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

            {/* Worklist Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                {/* Filters */}
                <div className="p-4 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                        <div className="relative flex-1">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                            <input type="text" placeholder="Search patient name, ID, order..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                        </div>
                        <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }}>
                            <option value="ALL">All Priorities</option>
                            <option value="STAT">STAT</option>
                            <option value="URGENT">Urgent</option>
                            <option value="NORMAL">Normal</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Patient Details</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Priority</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Tests Requested</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Tubes</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Wait Time</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-12 text-slate-400">No samples match your search criteria</td></tr>
                            ) : paginated.map((sample) => (
                                <tr key={sample.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                    <td className="px-5 py-3">
                                        <p className="font-semibold text-slate-700">{sample.patient.name}</p>
                                        <p className="text-xs text-slate-400">{sample.patient.pid} • {sample.patient.age}Y {sample.patient.gender}</p>
                                        {sample.patient.wardRoom && <p className="text-xs text-primary mt-0.5">{sample.patient.wardRoom}</p>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${PRIORITY_COLORS[sample.priority]}`}>
                                            {sample.priority}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-slate-700 font-medium">{sample.testType}</p>
                                        <div className="flex gap-1 mt-1 flex-wrap">
                                            {sample.testCodes.map((c) => (
                                                <span key={c} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{c}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-1">
                                            {sample.tubeTypes.map((t) => (
                                                <div key={t} className={`w-4 h-4 rounded-full ${TUBE_COLOR_MAP[t]} border border-white shadow-sm`} title={formatStatusLabel(t)} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-sm font-semibold ${(sample.waitTimeMinutes ?? 0) > 30 ? 'text-red-600' : (sample.waitTimeMinutes ?? 0) > 15 ? 'text-amber-600' : 'text-slate-600'}`}>
                                            {sample.waitTimeMinutes} min
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => alert(`Collection started for ${sample.sampleId}`)} className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors">
                                                <span className="material-icons text-sm mr-1 align-middle">play_arrow</span>Collect
                                            </button>
                                            <button onClick={() => alert(`Rejected ${sample.sampleId}`)} className="px-3 py-1.5 border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors">
                                                <span className="material-icons text-sm mr-1 align-middle">cancel</span>Reject
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
                    <p>Showing {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
                    <div className="flex items-center gap-2">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                            <span className="material-icons text-base">chevron_left</span>Prev
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button key={page} onClick={() => setCurrentPage(page)} className={`w-8 h-8 rounded-lg text-sm font-bold transition-colors ${currentPage === page ? 'bg-primary text-white shadow-sm' : 'border border-slate-200 hover:bg-slate-50 text-slate-600'}`}>{page}</button>
                        ))}
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                            Next<span className="material-icons text-base">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
