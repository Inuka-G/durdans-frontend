'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_MLT_WORKLIST, MOCK_MLT_STATS, MOCK_INSTRUMENTS, PRIORITY_COLORS, SAMPLE_STATUS_COLORS, INSTRUMENT_STATUS_CONFIG, formatStatusLabel } from '@/constants/sample-lifecycle';

const PAGE_SIZE = 8;
const DEPARTMENTS = ['All Departments', 'Haematology', 'Biochemistry', 'Immunology', 'Microbiology'];
const TEST_TYPES = ['All Test Types', 'Full Blood Count', 'Lipid Profile', 'Thyroid Panel', 'HbA1c', 'Blood Culture'];

export default function MLTWorklistPage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [department, setDepartment] = useState('All Departments');
    const [testType, setTestType] = useState('All Test Types');
    const [currentPage, setCurrentPage] = useState(1);

    const filtered = useMemo(() => {
        return MOCK_MLT_WORKLIST.filter((s) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || s.patient.name.toLowerCase().includes(q) || s.sampleId.toLowerCase().includes(q);
            const matchesDept = department === 'All Departments' || s.department === department;
            const matchesTest = testType === 'All Test Types' || s.testType.includes(testType);
            return matchesSearch && matchesDept && matchesTest;
        });
    }, [searchQuery, department, testType]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div>
            <div className="mb-6">
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Laboratory › Worklist</p>
                <h1 className="text-2xl font-bold text-slate-800 mt-0.5">Sample Worklist</h1>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {[
                    { label: 'Pending Tests', value: MOCK_MLT_STATS.pendingTests, icon: 'science', color: 'blue', sub: `Since ${MOCK_MLT_STATS.pendingSince}` },
                    { label: 'Rejected Tests', value: MOCK_MLT_STATS.rejectedTests, icon: 'cancel', color: 'red', sub: `Since ${MOCK_MLT_STATS.rejectedSince}` },
                    { label: 'Critical Results', value: MOCK_MLT_STATS.criticalResults, icon: 'warning', color: 'orange', sub: 'Require notification' },
                    { label: 'My Drafts', value: MOCK_MLT_STATS.myDrafts, icon: 'edit_note', color: 'violet', sub: 'Pending submission' },
                ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                        <div className={`w-10 h-10 rounded-xl bg-${s.color}-100 flex items-center justify-center mb-2`}>
                            <span className={`material-icons text-${s.color}-600`}>{s.icon}</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{s.value}</p>
                        <p className="text-xs text-slate-500">{s.label}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{s.sub}</p>
                    </div>
                ))}
            </div>

            <div className="flex gap-5">
                {/* Worklist Table */}
                <div className="flex-1 min-w-0 bg-white rounded-2xl shadow-sm border border-slate-200/60">
                    <div className="p-4 border-b border-slate-100">
                        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                            <div className="relative flex-1">
                                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                                <input type="text" placeholder="Search sample ID, patient..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                            </div>
                            <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={department} onChange={(e) => { setDepartment(e.target.value); setCurrentPage(1); }}>
                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={testType} onChange={(e) => { setTestType(e.target.value); setCurrentPage(1); }}>
                                {TEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Sample ID</th>
                                    <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient Details</th>
                                    <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Test Type</th>
                                    <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Priority</th>
                                    <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                    <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginated.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center py-12 text-slate-400">No samples match your filters</td></tr>
                                ) : paginated.map((s) => (
                                    <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-5 py-3 font-semibold text-primary">{s.sampleId}</td>
                                        <td className="px-4 py-3"><p className="font-medium text-slate-700">{s.patient.name}</p><p className="text-xs text-slate-400">{s.patient.pid} • {s.patient.age}Y {s.patient.gender}</p></td>
                                        <td className="px-4 py-3"><p className="text-slate-700">{s.testType}</p><p className="text-[10px] text-slate-400">{s.department}</p></td>
                                        <td className="px-4 py-3"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${PRIORITY_COLORS[s.priority]}`}>{s.priority}</span></td>
                                        <td className="px-4 py-3"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${SAMPLE_STATUS_COLORS[s.status]}`}>{formatStatusLabel(s.status)}</span></td>
                                        <td className="px-4 py-3 text-right">
                                            <button onClick={() => { alert(`Testing started: ${s.sampleId}`); router.push('/mlt/result-entry'); }} className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors">
                                                <span className="material-icons text-sm mr-1 align-middle">play_arrow</span>Start
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
                        <p>Showing {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
                        <div className="flex items-center gap-2">
                            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><span className="material-icons text-base">chevron_left</span>Prev</button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => <button key={p} onClick={() => setCurrentPage(p)} className={`w-8 h-8 rounded-lg text-sm font-bold transition-colors ${currentPage === p ? 'bg-primary text-white shadow-sm' : 'border border-slate-200 hover:bg-slate-50 text-slate-600'}`}>{p}</button>)}
                            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next<span className="material-icons text-base">chevron_right</span></button>
                        </div>
                    </div>
                </div>

                {/* Instrument Status Sidebar */}
                <div className="w-48 flex-shrink-0 space-y-3 hidden xl:block">
                    <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-1">Instruments</p>
                    {MOCK_INSTRUMENTS.map((inst) => {
                        const cfg = INSTRUMENT_STATUS_CONFIG[inst.status];
                        return (
                            <div key={inst.id} className="bg-white rounded-xl border border-slate-200/60 p-3 shadow-sm">
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${cfg.badge}`}>{cfg.label}</span>
                                </div>
                                <p className="text-xs font-semibold text-slate-700 truncate">{inst.name}</p>
                                <p className="text-[10px] text-slate-400">{inst.testsToday} tests today</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
