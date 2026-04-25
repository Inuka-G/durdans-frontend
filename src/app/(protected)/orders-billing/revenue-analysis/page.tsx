'use client';

import { useEffect, useMemo, useState } from 'react';
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { formatCurrency } from '@/constants/orders-billing';
import { getBills } from '@/lib/api';

// ─── Mock RBAC ────────────────────────────────────────────────────────────────
// In a real app this would come from an auth context / JWT
const CURRENT_USER = {
    name: 'Dr. Adrian S.',
    role: 'ADMIN', // Change to 'RECEPTIONIST' to see the access-denied view
    permissions: ['view_revenue', 'export_reports', 'view_audit_log'],
};

const MOCK_AUDIT_LOG = [
    { id: 1, action: 'Revenue report viewed', user: 'Dr. Adrian S.', role: 'Admin', timestamp: '2023-10-25 09:14:22', ip: '192.168.1.101' },
    { id: 2, action: 'Revenue report exported (PDF)', user: 'Dr. Adrian S.', role: 'Admin', timestamp: '2023-10-24 16:32:11', ip: '192.168.1.101' },
    { id: 3, action: 'Revenue report viewed', user: 'Nimal P.', role: 'Manager', timestamp: '2023-10-24 11:05:44', ip: '192.168.1.110' },
    { id: 4, action: 'Revenue report viewed', user: 'Dr. Adrian S.', role: 'Admin', timestamp: '2023-10-23 14:20:07', ip: '192.168.1.101' },
    { id: 5, action: 'Revenue data refreshed', user: 'System', role: 'System', timestamp: '2023-10-23 00:00:00', ip: 'n/a' },
];

// ─── Data By Period ───────────────────────────────────────────────────────────

type Period = '7' | '30' | '90' | '365';
const PERIOD_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

type BillLike = {
    billDate?: string;
    orderDate?: string;
    totalAmount?: number;
    paidAmount?: number;
    outstandingAmount?: number;
    tests?: Array<{ category?: string; testName?: string; quantity?: number; totalPrice?: number; unitPrice?: number }>;
    payments?: Array<{ paymentMethod?: string; method?: string; amount?: number }>;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-3 text-xs">
                <p className="font-bold text-slate-700 mb-1">{label}</p>
                {payload.map((entry: { name: string; value: number; color: string }, i: number) => (
                    <p key={i} style={{ color: entry.color }} className="font-semibold">
                        {entry.name}: {formatCurrency(entry.value)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
}

export default function RevenueAnalysisPage() {
    const [period, setPeriod] = useState<Period>('30');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showAuditLog, setShowAuditLog] = useState(false);
    const [bills, setBills] = useState<BillLike[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const periodLabels: Record<Period, string> = { '7': 'Last 7 Days', '30': 'Last 30 Days', '90': 'Last 90 Days', '365': 'Last Year' };

    const hasPermission = (perm: string) => CURRENT_USER.permissions.includes(perm);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            setError(null);
            const data = await getBills(0, 500);
            const list = data?.content ?? data ?? [];
            setBills(Array.isArray(list) ? list : []);
        } catch (err: any) {
            setError(err?.message || 'Failed to refresh revenue data.');
        } finally {
            setIsRefreshing(false);
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (!hasPermission('export_reports')) {
            alert('You do not have permission to export revenue reports.');
            return;
        }
        alert(`Exporting revenue report for ${periodLabels[period]}...`);
    };

    useEffect(() => {
        const fetchRevenueData = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getBills(0, 500);
                const list = data?.content ?? data ?? [];
                setBills(Array.isArray(list) ? list : []);
            } catch (err: any) {
                setError(err?.message || 'Failed to load revenue analysis.');
            } finally {
                setLoading(false);
            }
        };
        fetchRevenueData();
    }, []);

    const analytics = useMemo(() => {
        const now = new Date();
        const periodDays = Number(period);
        const startDate = new Date(now);
        startDate.setDate(now.getDate() - periodDays);

        const inPeriod = bills.filter((bill) => {
            const dateValue = bill.billDate ?? bill.orderDate;
            if (!dateValue) return false;
            const dt = new Date(dateValue);
            return !Number.isNaN(dt.getTime()) && dt >= startDate && dt <= now;
        });

        const totalRevenue = inPeriod.reduce((sum, b) => sum + Number(b.totalAmount ?? 0), 0);
        const totalCollections = inPeriod.reduce((sum, b) => sum + Number(b.paidAmount ?? 0), 0);
        const outstanding = inPeriod.reduce((sum, b) => sum + Number(b.outstandingAmount ?? 0), 0);
        const transactions = inPeriod.reduce((sum, b) => sum + Number((b.payments ?? []).length), 0);
        const collectionRate = totalRevenue > 0 ? (totalCollections / totalRevenue) * 100 : 0;

        const prevStart = new Date(startDate);
        prevStart.setDate(startDate.getDate() - periodDays);
        const previousRevenue = bills
            .filter((bill) => {
                const dateValue = bill.billDate ?? bill.orderDate;
                if (!dateValue) return false;
                const dt = new Date(dateValue);
                return !Number.isNaN(dt.getTime()) && dt >= prevStart && dt < startDate;
            })
            .reduce((sum, b) => sum + Number(b.totalAmount ?? 0), 0);
        const growthRaw = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;
        const growth = `${growthRaw >= 0 ? '+' : ''}${growthRaw.toFixed(1)}%`;

        const buckets = period === '7' ? 7 : period === '30' ? 4 : period === '90' ? 3 : 6;
        const labels = period === '7'
            ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            : period === '30'
                ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4']
                : period === '90'
                    ? ['M1', 'M2', 'M3']
                    : ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'];
        const chartData = Array.from({ length: buckets }, (_, idx) => ({
            label: labels[idx] ?? `${idx + 1}`,
            revenue: 0,
            collections: 0,
            outstanding: 0,
        }));

        for (const bill of inPeriod) {
            const dateValue = bill.billDate ?? bill.orderDate;
            if (!dateValue) continue;
            const dt = new Date(dateValue);
            if (Number.isNaN(dt.getTime())) continue;
            const diffDays = Math.max(0, Math.floor((now.getTime() - dt.getTime()) / (1000 * 60 * 60 * 24)));
            const bucketSize = Math.max(1, Math.ceil(periodDays / buckets));
            const bucketIndex = Math.min(buckets - 1, Math.floor((periodDays - 1 - diffDays) / bucketSize));
            chartData[bucketIndex].revenue += Number(bill.totalAmount ?? 0);
            chartData[bucketIndex].collections += Number(bill.paidAmount ?? 0);
            chartData[bucketIndex].outstanding += Number(bill.outstandingAmount ?? 0);
        }

        const paymentMethodMap = new Map<string, number>();
        for (const bill of inPeriod) {
            for (const payment of bill.payments ?? []) {
                const keyRaw = payment.paymentMethod ?? payment.method ?? 'UNKNOWN';
                const key = String(keyRaw).replaceAll('_', ' ').toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase());
                paymentMethodMap.set(key, (paymentMethodMap.get(key) ?? 0) + Number(payment.amount ?? 0));
            }
        }
        const paymentMethodsRaw = Array.from(paymentMethodMap.entries()).sort((a, b) => b[1] - a[1]);
        const paymentMethodsTotal = paymentMethodsRaw.reduce((s, [, v]) => s + v, 0);
        const paymentMethods = paymentMethodsRaw.slice(0, 5).map(([name, value], idx) => ({
            name,
            value: paymentMethodsTotal > 0 ? Number(((value / paymentMethodsTotal) * 100).toFixed(1)) : 0,
            color: PERIOD_COLORS[idx % PERIOD_COLORS.length],
        }));

        const categoryMap = new Map<string, { revenue: number; orders: number }>();
        const testMap = new Map<string, { revenue: number; orders: number }>();
        for (const bill of inPeriod) {
            for (const test of bill.tests ?? []) {
                const category = test.category ?? 'Other';
                const testName = test.testName ?? 'Unnamed Test';
                const quantity = Number(test.quantity ?? 1);
                const revenue = Number(test.totalPrice ?? (Number(test.unitPrice ?? 0) * quantity));

                const cat = categoryMap.get(category) ?? { revenue: 0, orders: 0 };
                cat.revenue += revenue;
                cat.orders += quantity;
                categoryMap.set(category, cat);

                const t = testMap.get(testName) ?? { revenue: 0, orders: 0 };
                t.revenue += revenue;
                t.orders += quantity;
                testMap.set(testName, t);
            }
        }

        const categoryRevenue = Array.from(categoryMap.entries())
            .map(([category, v]) => ({ category, revenue: v.revenue, orders: v.orders }))
            .sort((a, b) => b.revenue - a.revenue);

        const topTests = Array.from(testMap.entries())
            .map(([name, v]) => ({ name, orders: v.orders, revenue: v.revenue, trend: 'N/A', up: true }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        return {
            chartData,
            paymentMethods,
            categoryRevenue,
            topTests,
            stats: {
                totalRevenue,
                totalCollections,
                outstanding,
                growth,
                collectionRate: Number(collectionRate.toFixed(1)),
                transactions,
            },
        };
    }, [bills, period]);

    // ── RBAC Guard ────────────────────────────────────────────────────────────
    if (!hasPermission('view_revenue')) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center">
                    <span className="material-icons text-3xl text-red-600">lock</span>
                </div>
                <h2 className="text-xl font-bold text-slate-800">Access Restricted</h2>
                <p className="text-sm text-slate-500 text-center max-w-xs">
                    You do not have permission to view revenue reports.
                    Please contact your system administrator.
                </p>
                <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700 flex items-center gap-2">
                    <span className="material-icons text-base">security</span>
                    Required permission: <span className="font-mono font-bold">view_revenue</span>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300 animate-spin">progress_activity</span>
                <p className="text-sm text-slate-400 font-medium">Loading revenue analysis...</p>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Revenue Analysis</h1>
                    <p className="text-sm text-slate-500 mt-1">Financial performance and revenue breakdown</p>
                    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {/* Period buttons */}
                    <div className="flex items-center gap-1">
                        {(['7', '30', '90', '365'] as Period[]).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${period === p
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                {periodLabels[p]}
                            </button>
                        ))}
                    </div>
                    {/* Refresh */}
                    <button
                        onClick={handleRefresh}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                        <span className={`material-icons text-base ${isRefreshing ? 'animate-spin' : ''}`}>refresh</span>
                        {isRefreshing ? 'Refreshing...' : 'Refresh'}
                    </button>
                    {/* Export */}
                    {hasPermission('export_reports') && (
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            <span className="material-icons text-base">download</span>
                            Export
                        </button>
                    )}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <span className="material-icons text-blue-600">trending_up</span>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{analytics.stats.growth}</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(analytics.stats.totalRevenue)}</p>
                    <p className="text-xs text-slate-500">Total Revenue</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-emerald-600">account_balance_wallet</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(analytics.stats.totalCollections)}</p>
                    <p className="text-xs text-slate-500">Collections</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-amber-600">pending_actions</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(analytics.stats.outstanding)}</p>
                    <p className="text-xs text-slate-500">Outstanding</p>
                </div>
                {/* NEW: Transactions KPI card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                            <span className="material-icons text-violet-600">receipt</span>
                        </div>
                        <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-1 rounded-lg">{analytics.stats.collectionRate}% rate</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{analytics.stats.transactions.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">Transactions</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Revenue Trend Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Revenue Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={analytics.chartData}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorCollections" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" fill="url(#colorRevenue)" strokeWidth={2} />
                            <Area type="monotone" dataKey="collections" name="Collections" stroke="#10b981" fill="url(#colorCollections)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Payment Methods Pie */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Payment Methods</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={analytics.paymentMethods} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                                {analytics.paymentMethods.map((entry, i) => (
                                    <Cell key={i} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-2 space-y-1.5">
                        {analytics.paymentMethods.map((m) => (
                            <div key={m.name} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                                    <span className="text-slate-600">{m.name}</span>
                                </div>
                                <span className="font-bold text-slate-700">{m.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Category Revenue Bar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Revenue by Category</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={analytics.categoryRevenue}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="category" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Tests Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Top Performing Tests</h3>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="text-left pb-3">Test</th>
                                <th className="text-right pb-3">Orders</th>
                                <th className="text-right pb-3">Revenue</th>
                                <th className="text-right pb-3">Trend</th>
                            </tr>
                        </thead>
                        <tbody>
                            {analytics.topTests.map((test) => (
                                <tr key={test.name} className="border-t border-slate-50">
                                    <td className="py-2.5 font-medium text-slate-700">{test.name}</td>
                                    <td className="py-2.5 text-right text-slate-500">{test.orders}</td>
                                    <td className="py-2.5 text-right font-semibold text-slate-700">{formatCurrency(test.revenue)}</td>
                                    <td className="py-2.5 text-right">
                                        <span className={`inline-flex items-center text-xs font-bold ${test.up ? 'text-emerald-600' : 'text-red-500'}`}>
                                            <span className="material-icons text-sm">{test.up ? 'arrow_upward' : 'arrow_downward'}</span>
                                            {test.trend}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Security Audit Log */}
            {hasPermission('view_audit_log') && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                    <button
                        onClick={() => setShowAuditLog(v => !v)}
                        className="w-full flex items-center justify-between text-left"
                    >
                        <div className="flex items-center gap-2">
                            <span className="material-icons text-amber-600">security</span>
                            <span className="font-bold text-amber-800">Security Audit Log</span>
                            <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-lg">
                                Revenue report access history
                            </span>
                        </div>
                        <span className="material-icons text-amber-600">
                            {showAuditLog ? 'expand_less' : 'expand_more'}
                        </span>
                    </button>

                    {showAuditLog && (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                                        <th className="text-left pb-3">Action</th>
                                        <th className="text-left pb-3">User</th>
                                        <th className="text-left pb-3">Role</th>
                                        <th className="text-left pb-3">Timestamp</th>
                                        <th className="text-left pb-3">IP Address</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {MOCK_AUDIT_LOG.map((entry) => (
                                        <tr key={entry.id} className="border-t border-amber-100">
                                            <td className="py-2.5 font-medium text-amber-900">{entry.action}</td>
                                            <td className="py-2.5 text-amber-800">{entry.user}</td>
                                            <td className="py-2.5">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-700">
                                                    {entry.role}
                                                </span>
                                            </td>
                                            <td className="py-2.5 font-mono text-xs text-amber-700">{entry.timestamp}</td>
                                            <td className="py-2.5 font-mono text-xs text-amber-600">{entry.ip}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}