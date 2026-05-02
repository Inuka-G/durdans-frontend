'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { Bill } from '@/types/orders-billing';
import { formatCurrency, PAYMENT_STATUS_COLORS, formatDate } from '@/constants/orders-billing';
import { getOrdersBillingStats } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type PaymentFilter = 'ALL' | 'PAID' | 'PARTIAL' | 'OVERDUE';
const PAGE_SIZE = 4;

// ─── Page Component ───────────────────────────────────────────────────────────

export default function BillsPaymentsPage() {
    const router = useRouter();

    // ── Data State ─────────────────────────────────────────────────────────────
    const [bills, setBills] = useState<Bill[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // ── Stats State ────────────────────────────────────────────────────────────
    const [stats, setStats] = useState<any>(null);
    const [statsLoading, setStatsLoading] = useState(true);

    // ── Filter State ───────────────────────────────────────────────────────────
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<PaymentFilter>('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [appliedDateFrom, setAppliedDateFrom] = useState('');
    const [appliedDateTo, setAppliedDateTo] = useState('');

    // ── Fetch Bills ────────────────────────────────────────────────────────────
    useEffect(() => {
        const fetchBills = async () => {
            try {
                setLoading(true);
                setError(null);
                // NOTE: If a dedicated getBills() endpoint is added to api.ts, replace this call.
                // Currently importing dynamically to avoid breaking if not yet exported.
                const api = await import('@/lib/api');
                const res = await (api as any).getBills
                    ? (api as any).getBills()
                    : Promise.resolve({ data: { content: [] } });
                const content = res?.data?.content ?? res?.data ?? [];
                setBills(Array.isArray(content) ? content : []);
            } catch (err: any) {
                setError(err?.message || 'Failed to load bills.');
            } finally {
                setLoading(false);
            }
        };

        fetchBills();
    }, []);

    // ── Fetch Stats ────────────────────────────────────────────────────────────
    useEffect(() => {
        const fetchStats = async () => {
            try {
                setStatsLoading(true);
                const data = await getOrdersBillingStats(); // already unwrapped
                setStats(data);
            } catch {
                // non-critical, fail silently
            } finally {
                setStatsLoading(false);
            }
        };
        fetchStats();
    }, []);

    // ── Date Filter Handlers ───────────────────────────────────────────────────
    const handleApplyDateFilter = () => {
        setAppliedDateFrom(dateFrom);
        setAppliedDateTo(dateTo);
        setCurrentPage(1);
    };

    const handleResetDateFilter = () => {
        setDateFrom('');
        setDateTo('');
        setAppliedDateFrom('');
        setAppliedDateTo('');
        setCurrentPage(1);
    };

    // ── Client-side Filtering ──────────────────────────────────────────────────
    const filtered = useMemo(() => {
        return bills.filter((b) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch =
                !q ||
                b.billId?.toLowerCase().includes(q) ||
                b.patientName?.toLowerCase().includes(q) ||
                b.patientId?.toLowerCase().includes(q);
            const matchesStatus = statusFilter === 'ALL' || b.paymentStatus === statusFilter;
            const billDate = new Date(b.billDate);
            const matchesFrom = !appliedDateFrom || billDate >= new Date(appliedDateFrom);
            const matchesTo = !appliedDateTo || billDate <= new Date(appliedDateTo);
            return matchesSearch && matchesStatus && matchesFrom && matchesTo;
        });
    }, [bills, searchQuery, statusFilter, appliedDateFrom, appliedDateTo]);

    // ── Derived Stats (fallback to computed from bills if API stats unavailable) ─
    const totalBilled = stats?.totalBilled ?? bills.reduce((s, b) => s + (b.totalAmount ?? 0), 0);
    const totalCollected = stats?.totalCollected ?? bills.reduce((s, b) => s + (b.paidAmount ?? 0), 0);
    const totalOutstanding = stats?.totalOutstanding ?? bills.reduce((s, b) => s + (b.outstandingAmount ?? 0), 0);
    const overdueCount = stats?.overduePayments ?? bills.filter(b => b.paymentStatus === 'OVERDUE').length;

    // ── Pagination ─────────────────────────────────────────────────────────────
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleSearch = (v: string) => { setSearchQuery(v); setCurrentPage(1); };
    const handleStatus = (v: PaymentFilter) => { setStatusFilter(v); setCurrentPage(1); };

    // ── Loading State ──────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300 animate-spin">progress_activity</span>
                <p className="text-sm text-slate-400 font-medium">Loading bills...</p>
            </div>
        );
    }

    // ── Error State ────────────────────────────────────────────────────────────
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-red-300">error_outline</span>
                <h2 className="text-xl font-bold text-slate-700">Failed to Load Bills</h2>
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
                    <h1 className="text-2xl font-bold text-slate-800">Bills &amp; Payments</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage invoices and record patient payments</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => router.push('/orders-billing/payments/new')}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
                    >
                        <span className="material-icons text-lg">payments</span>
                        Record Payment
                    </button>
                    <button
                        onClick={() => router.push('/orders-billing/payment-history')}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        <span className="material-icons text-lg">history</span>
                        Payment History
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-blue-600">receipt_long</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">
                        {statsLoading ? <span className="text-slate-300 animate-pulse">—</span> : formatCurrency(totalBilled)}
                    </p>
                    <p className="text-xs text-slate-500">Total Billed</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-emerald-600">account_balance_wallet</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">
                        {statsLoading ? <span className="text-slate-300 animate-pulse">—</span> : formatCurrency(totalCollected)}
                    </p>
                    <p className="text-xs text-slate-500">Total Collected</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-amber-600">pending_actions</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">
                        {statsLoading ? <span className="text-slate-300 animate-pulse">—</span> : formatCurrency(totalOutstanding)}
                    </p>
                    <p className="text-xs text-slate-500">Outstanding</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-red-600">warning</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">
                        {statsLoading ? <span className="text-slate-300 animate-pulse">—</span> : overdueCount}
                    </p>
                    <p className="text-xs text-slate-500">Overdue Bills</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                <div className="flex flex-col gap-3">
                    {/* Row 1: Search + Status */}
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                        <div className="relative flex-1">
                            <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                            <input
                                type="text"
                                placeholder="Search by Bill ID, Patient Name, or Patient ID..."
                                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="material-icons text-lg text-slate-400">filter_list</span>
                            <select
                                className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                value={statusFilter}
                                onChange={(e) => handleStatus(e.target.value as PaymentFilter)}
                            >
                                <option value="ALL">All Statuses</option>
                                <option value="PAID">Paid</option>
                                <option value="PARTIAL">Partial</option>
                                <option value="OVERDUE">Overdue</option>
                            </select>
                        </div>
                    </div>

                    {/* Row 2: Date Range */}
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center border-t border-slate-100 pt-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex-shrink-0 flex items-center gap-1.5">
                            <span className="material-icons text-sm">date_range</span>
                            Date Range
                        </span>
                        <div className="flex flex-1 items-center gap-2">
                            <input
                                type="date"
                                className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                value={dateFrom}
                                onChange={e => setDateFrom(e.target.value)}
                            />
                            <span className="text-slate-400 text-xs font-semibold">to</span>
                            <input
                                type="date"
                                className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                value={dateTo}
                                onChange={e => setDateTo(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleApplyDateFilter}
                                className="px-4 py-2 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary/90 transition-colors"
                            >
                                Apply Filter
                            </button>
                            {(appliedDateFrom || appliedDateTo) && (
                                <button
                                    onClick={handleResetDateFilter}
                                    className="px-3 py-2 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors flex items-center gap-1"
                                >
                                    <span className="material-icons text-base">close</span>
                                    Reset
                                </button>
                            )}
                        </div>
                        {(appliedDateFrom || appliedDateTo) && (
                            <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-lg flex-shrink-0">
                                {appliedDateFrom && appliedDateTo
                                    ? `${appliedDateFrom} → ${appliedDateTo}`
                                    : appliedDateFrom
                                        ? `From ${appliedDateFrom}`
                                        : `Until ${appliedDateTo}`}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Bill ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Date</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Total</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Paid</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Outstanding</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-12 text-slate-400">
                                        {bills.length === 0
                                            ? 'No bills available.'
                                            : 'No bills found matching your search.'}
                                    </td>
                                </tr>
                            ) : (
                                paginated.map((bill) => (
                                    <tr key={bill.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-5 py-3 font-semibold text-primary">{bill.billId}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-700">{bill.patientName}</p>
                                            <p className="text-xs text-slate-400">{bill.patientId}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">{formatDate(bill.billDate)}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatCurrency(bill.totalAmount)}</td>
                                        <td className="px-4 py-3 text-right text-slate-500">{formatCurrency(bill.paidAmount)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <span className={`font-semibold ${bill.outstandingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {formatCurrency(bill.outstandingAmount)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${PAYMENT_STATUS_COLORS[bill.paymentStatus]}`}>
                                                {bill.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => router.push(`/orders-billing/bills/${bill.id}`)}
                                                    className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                                                    title="View Bill"
                                                >
                                                    <span className="material-icons text-lg text-primary">visibility</span>
                                                </button>
                                                <button
                                                    onClick={() => router.push('/orders-billing/payments/new')}
                                                    className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                                                    title="Record Payment"
                                                >
                                                    <span className="material-icons text-lg text-emerald-600">payments</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between text-sm text-slate-500">
                <p>
                    Showing {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} to{' '}
                    {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex items-center gap-2">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => p - 1)}
                        className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        <span className="material-icons text-base">chevron_left</span>Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-lg text-sm font-bold transition-colors ${currentPage === page ? 'bg-primary text-white shadow-sm' : 'border border-slate-200 hover:bg-slate-50 text-slate-600'}`}
                        >
                            {page}
                        </button>
                    ))}
                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => p + 1)}
                        className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        Next<span className="material-icons text-base">chevron_right</span>
                    </button>
                </div>
            </div>
        </div>
    );
}