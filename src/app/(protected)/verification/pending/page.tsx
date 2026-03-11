'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { mockPendingSamples, QC_STATUS_CONFIG, FLAG_COLORS } from '@/constants/sample-lifecycle';

const PAGE_SIZE = 10;

export default function PendingVerificationPage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [expandedReason, setExpandedReason] = useState<string | null>(null);

    const filtered = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return mockPendingSamples.filter((s) => {
            const matchesSearch = s.sampleId.toLowerCase().includes(q) || s.patientName.toLowerCase().includes(q) || s.testType.toLowerCase().includes(q) || s.mltName.toLowerCase().includes(q);
            const matchesStatus = statusFilter === 'All' || (statusFilter === 'RETURNED' && s.verificationStatus === 'RETURNED') || (statusFilter === 'PENDING' && s.verificationStatus !== 'RETURNED');
            return matchesSearch && matchesStatus;
        });
    }, [searchQuery, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const totalPending = mockPendingSamples.filter((s) => s.verificationStatus !== 'RETURNED').length;
    const returnedCount = mockPendingSamples.filter((s) => s.verificationStatus === 'RETURNED').length;
    const criticalPending = mockPendingSamples.filter((s) => s.urgency === 'STAT').length;

    const allSelected = paginated.length > 0 && paginated.every((s) => selectedIds.includes(s.id));

    const toggleAll = () => {
        if (allSelected) {
            setSelectedIds((prev) => prev.filter((id) => !paginated.find((s) => s.id === id)));
        } else {
            setSelectedIds((prev) => [...prev, ...paginated.map((s) => s.id).filter((id) => !prev.includes(id))]);
        }
    };

    const toggleOne = (id: string) => {
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    };

    const handleReview = (sampleId: string) => {
        router.push(`/verification/review/${sampleId}`);
    };

    const handleBulkApprove = () => {
        alert(`Approving ${selectedIds.length} selected samples`);
        setSelectedIds([]);
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Pending Verification</h1>
                    <p className="text-sm text-slate-500 mt-1">Review and approve laboratory test results for clinical release.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-semibold">
                    <span className="material-icons text-sm">download</span>Export List
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <span className="material-icons text-blue-600">biotech</span>
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{totalPending}</p>
                    <p className="text-xs text-slate-500">Total Pending Samples</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                            <span className="material-icons text-red-600">warning</span>
                        </div>
                        <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-lg">Urgent</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{criticalPending}</p>
                    <p className="text-xs text-slate-500">Critical Pending</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                            <span className="material-icons text-orange-600">assignment_return</span>
                        </div>
                        <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg">Need re-verification</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{returnedCount}</p>
                    <p className="text-xs text-slate-500">Returned Cases</p>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        {['All', 'PENDING', 'RETURNED'].map((status) => (
                            <button
                                key={status}
                                onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === status ? 'bg-primary text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
                                {status === 'RETURNED' && returnedCount > 0 && (
                                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${statusFilter === status ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'}`}>{returnedCount}</span>
                                )}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-3">
                        <div className="relative">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                            <input type="text" placeholder="Search Sample ID..." className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-semibold">
                            <span className="material-icons text-sm">filter_list</span>Filter
                        </button>
                        {selectedIds.length > 0 && (
                            <button onClick={handleBulkApprove} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2">
                                <span className="material-icons text-sm">checklist</span>Bulk Approve ({selectedIds.length})
                            </button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                                <th className="px-5 py-3 border-b border-slate-100 w-12">
                                    <input type="checkbox" checked={allSelected} onChange={toggleAll} className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-300" />
                                </th>
                                <th className="px-4 py-3 border-b border-slate-100">Sample ID</th>
                                <th className="px-4 py-3 border-b border-slate-100">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100">Test Type</th>
                                <th className="px-4 py-3 border-b border-slate-100">MLT Name</th>
                                <th className="px-4 py-3 border-b border-slate-100">QC Status</th>
                                <th className="px-4 py-3 border-b border-slate-100">Flag</th>
                                <th className="px-4 py-3 border-b border-slate-100">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr><td colSpan={9} className="text-center py-12 text-slate-400">No samples found.</td></tr>
                            ) : paginated.map((sample) => {
                                const isSelected = selectedIds.includes(sample.id);
                                const isReturned = sample.verificationStatus === 'RETURNED';
                                return (
                                    <React.Fragment key={sample.id}>
                                        <tr className={`border-b border-slate-50 last:border-0 transition-colors ${isReturned ? 'bg-orange-50/30' : isSelected ? 'bg-blue-50/30' : 'hover:bg-slate-50/50'}`}>
                                            <td className="px-5 py-3">
                                                <input type="checkbox" checked={isSelected} onChange={() => toggleOne(sample.id)} className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-300" />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    {sample.urgency === 'STAT' && <span className="w-2 h-2 rounded-full bg-red-500"></span>}
                                                    <span className="font-mono font-semibold text-slate-700">{sample.sampleId}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-slate-800">{sample.patientName}</p>
                                                <p className="text-xs text-slate-400">{sample.patientId}</p>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{sample.testType}</td>
                                            <td className="px-4 py-3 text-slate-600">{sample.mltName}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${QC_STATUS_CONFIG[sample.qcStatus as keyof typeof QC_STATUS_CONFIG]?.className || 'bg-slate-100 text-slate-600'}`}>
                                                    {sample.qcStatus}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${FLAG_COLORS[sample.flag] || 'bg-slate-100 text-slate-600'}`}>
                                                    {sample.flag}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {isReturned ? (
                                                    <button onClick={() => setExpandedReason(expandedReason === sample.id ? null : sample.id)} className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-orange-100 text-orange-700 hover:bg-orange-200 transition-colors">
                                                        <span className="material-icons text-[14px]">refresh</span>RETURNED
                                                    </button>
                                                ) : (
                                                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-600">PENDING</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button onClick={() => handleReview(sample.sampleId)} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors text-white ${isReturned ? 'bg-orange-600 hover:bg-orange-700' : 'bg-primary hover:bg-primary/90'}`}>
                                                    {isReturned ? 'Re-verify' : 'Review'}
                                                </button>
                                            </td>
                                        </tr>
                                        {expandedReason === sample.id && isReturned && (
                                            <tr key={`${sample.id}-reason`} className="bg-orange-50/50 border-b border-orange-100/50">
                                                <td colSpan={9} className="px-14 py-4">
                                                    <div className="flex gap-3 items-start">
                                                        <span className="material-icons text-orange-600 text-[16px] mt-0.5">refresh</span>
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="text-xs font-bold text-orange-800">Returned by {sample.returnedBy}</span>
                                                                <span className="text-xs text-orange-600/70">{sample.returnedAt}</span>
                                                            </div>
                                                            <p className="text-sm text-orange-900 italic">"{sample.returnReason}"</p>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500 bg-slate-50/50">
                    <p>Showing {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} samples</p>
                    <div className="flex items-center gap-2">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-1 border border-slate-200 rounded-md hover:bg-white disabled:opacity-40 transition-colors">
                            <span className="material-icons text-lg">chevron_left</span>
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button key={page} onClick={() => setCurrentPage(page)} className={`w-7 h-7 rounded-md text-sm font-bold transition-colors ${currentPage === page ? 'bg-primary text-white' : 'border border-slate-200 hover:bg-white text-slate-600'}`}>{page}</button>
                        ))}
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-1 border border-slate-200 rounded-md hover:bg-white disabled:opacity-40 transition-colors">
                            <span className="material-icons text-lg">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
