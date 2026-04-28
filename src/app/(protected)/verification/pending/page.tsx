'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { FLAG_COLORS, PRIORITY_COLORS, SAMPLE_STATUS_COLORS, formatStatusLabel } from '@/constants/sample-lifecycle';
import { getVerificationPendingSamples, type VerificationPendingItem } from '@/lib/api';

const PAGE_SIZE = 10;

export default function PendingVerificationPage() {
    const router = useRouter();
    const [samples, setSamples] = useState<VerificationPendingItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [apiUnavailable, setApiUnavailable] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    const loadSamples = useCallback(async () => {
        setLoading(true);
        setError(null);
        setApiUnavailable(false);

        try {
            const data = await getVerificationPendingSamples();
            setSamples(data);
        } catch (err) {
            console.error('Failed to load verification queue', err);

            if (err instanceof AxiosError && err.response?.status === 404) {
                setSamples([]);
                setApiUnavailable(true);
            } else {
                setError('Failed to load pending verification samples. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSamples();
    }, [loadSamples]);

    const filtered = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return samples.filter((sample) => {
            return (
                q.length === 0 ||
                sample.barcode.toLowerCase().includes(q) ||
                sample.patientName.toLowerCase().includes(q) ||
                sample.patientId.toLowerCase().includes(q) ||
                sample.testName.toLowerCase().includes(q) ||
                (sample.mltName ?? '').toLowerCase().includes(q)
            );
        });
    }, [samples, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const totalPending = samples.length;
    const urgentPending = samples.filter((sample) => sample.priority === 'URGENT' || sample.priority === 'STAT').length;
    const abnormalCount = samples.filter((sample) => sample.flag && sample.flag !== 'NORMAL').length;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Pending Verification</h1>
                    <p className="text-sm text-slate-500 mt-1">Review and approve laboratory test results for clinical release.</p>
                </div>
                <button
                    type="button"
                    onClick={() => void loadSamples()}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span className={`material-icons text-sm ${loading ? 'animate-spin' : ''}`}>refresh</span>
                    Refresh
                </button>
            </div>

            {error && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {apiUnavailable && (
                <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Verification queue integration is not available in this backend build yet.
                </div>
            )}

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
                    <p className="text-2xl font-bold text-slate-800">{urgentPending}</p>
                    <p className="text-xs text-slate-500">Urgent Pending Samples</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                            <span className="material-icons text-orange-600">monitor_heart</span>
                        </div>
                        <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg">Abnormal</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{abnormalCount}</p>
                    <p className="text-xs text-slate-500">Abnormal Result Sets</p>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="w-full sm:w-auto text-xs font-bold uppercase tracking-wider text-slate-400">
                        Samples waiting for supervisor verification
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <div className="relative">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                            <input
                                type="text"
                                placeholder="Search barcode, patient, or test..."
                                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="py-16 text-center">
                        <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
                        <p className="mt-3 text-sm text-slate-500">Loading pending verification samples...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center text-slate-400">
                        <p className="text-sm font-medium">
                            {apiUnavailable
                                ? 'Pending verification data is not available in this environment yet.'
                                : samples.length === 0
                                ? 'No samples are currently waiting for verification.'
                                : 'No samples match your current search.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                                    <th className="px-4 py-3 border-b border-slate-100">Barcode</th>
                                    <th className="px-4 py-3 border-b border-slate-100">Patient</th>
                                    <th className="px-4 py-3 border-b border-slate-100">Test Type</th>
                                    <th className="px-4 py-3 border-b border-slate-100">MLT Name</th>
                                    <th className="px-4 py-3 border-b border-slate-100">Priority</th>
                                    <th className="px-4 py-3 border-b border-slate-100">Flag</th>
                                    <th className="px-4 py-3 border-b border-slate-100">Status</th>
                                    <th className="px-4 py-3 border-b border-slate-100">Submitted</th>
                                    <th className="px-4 py-3 border-b border-slate-100 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginated.map((sample) => {
                                    const flagClass = sample.flag ? FLAG_COLORS[sample.flag] ?? 'bg-slate-100 text-slate-600' : 'bg-slate-100 text-slate-600';
                                    return (
                                        <tr key={sample.sampleId} className="border-b border-slate-50 last:border-0 transition-colors hover:bg-slate-50/50">
                                            <td className="px-4 py-3 font-semibold text-primary">{sample.barcode}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-slate-800">{sample.patientName}</p>
                                                <p className="text-xs text-slate-400">{sample.patientId}</p>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{sample.testName}</td>
                                            <td className="px-4 py-3 text-slate-600">{sample.mltName ?? '-'}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${PRIORITY_COLORS[sample.priority as keyof typeof PRIORITY_COLORS] ?? 'bg-slate-100 text-slate-600'}`}>
                                                    {formatStatusLabel(sample.priority)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${flagClass}`}>
                                                    {sample.flag ?? 'UNFLAGGED'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${SAMPLE_STATUS_COLORS[sample.status] ?? 'bg-slate-100 text-slate-600'}`}>
                                                    {formatStatusLabel(sample.status)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-500">{formatSubmittedAt(sample.submittedAt)}</td>
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    onClick={() => router.push(`/verification/review/${sample.sampleId}`)}
                                                    className="px-4 py-1.5 text-xs font-bold rounded-lg transition-colors text-white bg-primary hover:bg-primary/90"
                                                >
                                                    Review
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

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

function formatSubmittedAt(value: string | number | null) {
    if (!value) {
        return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '-';
    }

    return date.toLocaleString();
}
