'use client';

import { useState, useEffect, useMemo } from 'react';
import type { PaymentRecord, PaymentMethod, PaymentRecordStatus } from '@/types/orders-billing';
import { formatCurrency, PAYMENT_RECORD_STATUS_COLORS, METHOD_LABELS } from '@/constants/orders-billing';
import { getPaymentHistory } from '@/lib/api';

type MethodFilter = 'ALL' | PaymentMethod;
type StatusFilterType = 'ALL' | PaymentRecordStatus;
const PAGE_SIZE = 5;

export default function PaymentHistoryPage() {
    // ── Data State ─────────────────────────────────────────────────────────────
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // ── Filter State ───────────────────────────────────────────────────────────
    const [searchQuery, setSearchQuery] = useState('');
    const [methodFilter, setMethodFilter] = useState<MethodFilter>('ALL');
    const [statusFilter, setStatusFilter] = useState<StatusFilterType>('ALL');
    const [currentPage, setCurrentPage] = useState(1);

    // ── Fetch Payment History ──────────────────────────────────────────────────
    useEffect(() => {
        const fetchPayments = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getPaymentHistory(0, 100);
                setPayments(Array.isArray(data) ? data : []);
            } catch (err: any) {
                setError(err?.message || 'Failed to load payment history.');
            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, []);

    // ── Stats ──────────────────────────────────────────────────────────────────
    const totalTransactions = payments.length;
    const totalAmount = payments
        .filter(p => p.status === 'SUCCESS')
        .reduce((s, p) => s + p.amount, 0);
    const successRate = totalTransactions === 0
        ? 0
        : Math.round((payments.filter(p => p.status === 'SUCCESS').length / totalTransactions) * 100);

    // ── Client-side Filtering ──────────────────────────────────────────────────
    const filtered = useMemo(() => {
        return payments.filter((p) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch =
                !q ||
                p.transactionId?.toLowerCase().includes(q) ||
                p.patientName?.toLowerCase().includes(q) ||
                p.billId?.toLowerCase().includes(q);
            const matchesMethod = methodFilter === 'ALL' || p.method === methodFilter;
            const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
            return matchesSearch && matchesMethod && matchesStatus;
        });
    }, [payments, searchQuery, methodFilter, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleSearch = (v: string) => { setSearchQuery(v); setCurrentPage(1); };
    const handleMethod = (v: MethodFilter) => { setMethodFilter(v); setCurrentPage(1); };
    const handleStatus = (v: StatusFilterType) => { setStatusFilter(v); setCurrentPage(1); };

    // ── Loading State ──────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300 animate-spin">progress_activity</span>
                <p className="text-sm text-slate-400 font-medium">Loading payment history...</p>
            </div>
        );
    }

    // ── Error State ────────────────────────────────────────────────────────────
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-red-300">error_outline</span>
                <h2 className="text-xl font-bold text-slate-700">Failed to Load Payment History</h2>
                <p className="text-sm text-red-400">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary border border-primary/30 rounded-xl hover:bg-primary/5 transition-colors"
                >
                    <span className="material-icons text-base">refresh</span>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Payment History</h1>
                    <p className="text-sm text-slate-500 mt-1">Complete record of all payment transactions</p>
                </div>
                <button
                    onClick={() => alert('Export feature coming soon!')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                    <span className="material-icons text-lg">download</span>
                    Export
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-blue-600">swap_horiz</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{totalTransactions}</p>
                    <p className="text-xs text-slate-500">Total Transactions</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-emerald-600">payments</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalAmount)}</p>
                    <p className="text-xs text-slate-500">Total Collected</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-violet-600">verified</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{successRate}%</p>
                    <p className="text-xs text-slate-500">Success Rate</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative flex-1">
                        <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                        <input
                            type="text"
                            placeholder="Search by Transaction ID, Patient Name, Bill ID..."
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                        />
                    </div>
                    <select
                        className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={methodFilter}
                        onChange={(e) => handleMethod(e.target.value as MethodFilter)}
                    >
                        <option value="ALL">All Methods</option>
                        <option value="CASH">Cash</option>
                        <option value="CREDIT_CARD">Credit Card</option>
                        <option value="DEBIT_CARD">Debit Card</option>
                        <option value="INSURANCE">Insurance</option>
                        <option value="BANK_TRANSFER">Bank Transfer</option>
                    </select>
                    <select
                        className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={statusFilter}
                        onChange={(e) => handleStatus(e.target.value as StatusFilterType)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="SUCCESS">Success</option>
                        <option value="PENDING">Pending</option>
                        <option value="FAILED">Failed</option>
                        <option value="REFUNDED">Refunded</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Transaction ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Bill ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Amount</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Method</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Date & Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-12 text-slate-400">
                                        {payments.length === 0
                                            ? 'No payment records available.'
                                            : 'No payments found matching your search.'}
                                    </td>
                                </tr>
                            ) : (
                                paginated.map((p) => (
                                    <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-5 py-3 font-semibold text-slate-700">{p.transactionId}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-700">{p.patientName}</p>
                                            <p className="text-xs text-slate-400">{p.patientId}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">{p.billId}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatCurrency(p.amount)}</td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                                                <span className="material-icons text-base">
                                                    {p.method === 'CASH' ? 'money' : p.method === 'CREDIT_CARD' ? 'credit_card' : p.method === 'DEBIT_CARD' ? 'credit_card' : p.method === 'INSURANCE' ? 'health_and_safety' : 'account_balance'}
                                                </span>
                                                {METHOD_LABELS[p.method]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${PAYMENT_RECORD_STATUS_COLORS[p.status]}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 text-xs">{p.dateTime}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between text-sm text-slate-500">
                <p>Showing {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
                <div className="flex items-center gap-2">
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                        <span className="material-icons text-base">chevron_left</span>Previous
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
    );
}