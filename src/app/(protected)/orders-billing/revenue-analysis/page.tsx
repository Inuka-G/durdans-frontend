'use client';

import { useState } from 'react';
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { formatCurrency } from '@/constants/orders-billing';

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

const DATA_BY_PERIOD: Record<Period, {
    chartData: { label: string; revenue: number; collections: number; outstanding: number }[];
    stats: { totalRevenue: number; totalCollections: number; outstanding: number; growth: string; collectionRate: number; transactions: number };
    paymentMethods: { name: string; value: number; color: string }[];
    categoryRevenue: { category: string; revenue: number; orders: number }[];
    topTests: { name: string; orders: number; revenue: number; trend: string; up: boolean }[];
}> = {
    '7': {
        chartData: [
            { label: 'Mon', revenue: 180000, collections: 160000, outstanding: 20000 },
            { label: 'Tue', revenue: 210000, collections: 195000, outstanding: 15000 },
            { label: 'Wed', revenue: 165000, collections: 150000, outstanding: 15000 },
            { label: 'Thu', revenue: 195000, collections: 180000, outstanding: 15000 },
            { label: 'Fri', revenue: 230000, collections: 210000, outstanding: 20000 },
            { label: 'Sat', revenue: 150000, collections: 140000, outstanding: 10000 },
            { label: 'Sun', revenue: 90000, collections: 85000, outstanding: 5000 },
        ],
        stats: { totalRevenue: 1220000, totalCollections: 1120000, outstanding: 100000, growth: '+8.2%', collectionRate: 91.8, transactions: 124 },
        paymentMethods: [
            { name: 'Cash', value: 38, color: '#3b82f6' },
            { name: 'Credit Card', value: 28, color: '#10b981' },
            { name: 'Insurance', value: 22, color: '#f59e0b' },
            { name: 'Bank Transfer', value: 12, color: '#8b5cf6' },
        ],
        categoryRevenue: [
            { category: 'Biochemistry', revenue: 620000, orders: 312 },
            { category: 'Hematology', revenue: 480000, orders: 240 },
            { category: 'Urinalysis', revenue: 180000, orders: 210 },
        ],
        topTests: [
            { name: 'Complete Blood Count (CBC)', orders: 68, revenue: 81600, trend: '+12%', up: true },
            { name: 'Lipid Profile', orders: 45, revenue: 110250, trend: '+8%', up: true },
            { name: 'Fasting Blood Sugar', orders: 42, revenue: 35700, trend: '+5%', up: true },
            { name: 'HbA1c', orders: 38, revenue: 68400, trend: '-2%', up: false },
            { name: 'Liver Function Test', orders: 29, revenue: 63800, trend: '+15%', up: true },
        ],
    },
    '30': {
        chartData: [
            { label: 'Wk 1', revenue: 820000, collections: 750000, outstanding: 70000 },
            { label: 'Wk 2', revenue: 932000, collections: 880000, outstanding: 52000 },
            { label: 'Wk 3', revenue: 1105000, collections: 1020000, outstanding: 85000 },
            { label: 'Wk 4', revenue: 983000, collections: 910000, outstanding: 73000 },
        ],
        stats: { totalRevenue: 3840000, totalCollections: 3560000, outstanding: 280000, growth: '+12.4%', collectionRate: 92.7, transactions: 540 },
        paymentMethods: [
            { name: 'Cash', value: 35, color: '#3b82f6' },
            { name: 'Credit Card', value: 30, color: '#10b981' },
            { name: 'Insurance', value: 23, color: '#f59e0b' },
            { name: 'Bank Transfer', value: 12, color: '#8b5cf6' },
        ],
        categoryRevenue: [
            { category: 'Biochemistry', revenue: 1620000, orders: 810 },
            { category: 'Hematology', revenue: 1280000, orders: 640 },
            { category: 'Urinalysis', revenue: 480000, orders: 560 },
        ],
        topTests: [
            { name: 'Complete Blood Count (CBC)', orders: 312, revenue: 374400, trend: '+12%', up: true },
            { name: 'Lipid Profile', orders: 198, revenue: 485100, trend: '+8%', up: true },
            { name: 'Fasting Blood Sugar', orders: 178, revenue: 151300, trend: '+5%', up: true },
            { name: 'HbA1c', orders: 167, revenue: 300600, trend: '-2%', up: false },
            { name: 'Liver Function Test', orders: 134, revenue: 294800, trend: '+15%', up: true },
        ],
    },
    '90': {
        chartData: [
            { label: 'Aug', revenue: 975000, collections: 900000, outstanding: 75000 },
            { label: 'Sep', revenue: 1230000, collections: 1150000, outstanding: 80000 },
            { label: 'Oct', revenue: 1180000, collections: 1080000, outstanding: 100000 },
        ],
        stats: { totalRevenue: 3385000, totalCollections: 3130000, outstanding: 255000, growth: '+15.8%', collectionRate: 92.5, transactions: 1620 },
        paymentMethods: [
            { name: 'Cash', value: 37, color: '#3b82f6' },
            { name: 'Credit Card', value: 29, color: '#10b981' },
            { name: 'Insurance', value: 22, color: '#f59e0b' },
            { name: 'Bank Transfer', value: 12, color: '#8b5cf6' },
        ],
        categoryRevenue: [
            { category: 'Biochemistry', revenue: 1860000, orders: 930 },
            { category: 'Hematology', revenue: 1440000, orders: 720 },
            { category: 'Urinalysis', revenue: 540000, orders: 630 },
        ],
        topTests: [
            { name: 'Complete Blood Count (CBC)', orders: 520, revenue: 624000, trend: '+18%', up: true },
            { name: 'Lipid Profile', orders: 390, revenue: 955500, trend: '+12%', up: true },
            { name: 'Fasting Blood Sugar', orders: 340, revenue: 289000, trend: '+8%', up: true },
            { name: 'HbA1c', orders: 280, revenue: 504000, trend: '+3%', up: true },
            { name: 'Liver Function Test', orders: 220, revenue: 484000, trend: '+20%', up: true },
        ],
    },
    '365': {
        chartData: [
            { label: 'Jan', revenue: 7200000, collections: 6500000, outstanding: 700000 },
            { label: 'Mar', revenue: 7800000, collections: 7200000, outstanding: 600000 },
            { label: 'May', revenue: 8400000, collections: 7900000, outstanding: 500000 },
            { label: 'Jul', revenue: 9100000, collections: 8600000, outstanding: 500000 },
            { label: 'Sep', revenue: 9800000, collections: 9200000, outstanding: 600000 },
            { label: 'Nov', revenue: 10200000, collections: 9700000, outstanding: 500000 },
        ],
        stats: { totalRevenue: 52500000, totalCollections: 49100000, outstanding: 3400000, growth: '+22.4%', collectionRate: 93.5, transactions: 12480 },
        paymentMethods: [
            { name: 'Cash', value: 40, color: '#3b82f6' },
            { name: 'Credit Card', value: 29, color: '#10b981' },
            { name: 'Insurance', value: 20, color: '#f59e0b' },
            { name: 'Bank Transfer', value: 11, color: '#8b5cf6' },
        ],
        categoryRevenue: [
            { category: 'Biochemistry', revenue: 22000000, orders: 11000 },
            { category: 'Hematology', revenue: 18000000, orders: 9000 },
            { category: 'Urinalysis', revenue: 6500000, orders: 7600 },
        ],
        topTests: [
            { name: 'Complete Blood Count (CBC)', orders: 4200, revenue: 5040000, trend: '+22%', up: true },
            { name: 'Lipid Profile', orders: 3100, revenue: 7595000, trend: '+18%', up: true },
            { name: 'Fasting Blood Sugar', orders: 2800, revenue: 2380000, trend: '+14%', up: true },
            { name: 'HbA1c', orders: 2100, revenue: 3780000, trend: '+11%', up: true },
            { name: 'Liver Function Test', orders: 1680, revenue: 3696000, trend: '+25%', up: true },
        ],
    },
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
    const data = DATA_BY_PERIOD[period];

    const periodLabels: Record<Period, string> = { '7': 'Last 7 Days', '30': 'Last 30 Days', '90': 'Last 90 Days', '365': 'Last Year' };

    const hasPermission = (perm: string) => CURRENT_USER.permissions.includes(perm);

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => setIsRefreshing(false), 1200);
    };

    const handleExport = () => {
        if (!hasPermission('export_reports')) {
            alert('You do not have permission to export revenue reports.');
            return;
        }
        alert(`Exporting revenue report for ${periodLabels[period]}...`);
    };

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

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Revenue Analysis</h1>
                    <p className="text-sm text-slate-500 mt-1">Financial performance and revenue breakdown</p>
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
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{data.stats.growth}</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(data.stats.totalRevenue)}</p>
                    <p className="text-xs text-slate-500">Total Revenue</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-emerald-600">account_balance_wallet</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(data.stats.totalCollections)}</p>
                    <p className="text-xs text-slate-500">Collections</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-amber-600">pending_actions</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{formatCurrency(data.stats.outstanding)}</p>
                    <p className="text-xs text-slate-500">Outstanding</p>
                </div>
                {/* NEW: Transactions KPI card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                            <span className="material-icons text-violet-600">receipt</span>
                        </div>
                        <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-1 rounded-lg">{data.stats.collectionRate}% rate</span>
                    </div>
                    <p className="text-xl font-bold text-slate-800">{data.stats.transactions.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">Transactions</p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Revenue Trend Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Revenue Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={data.chartData}>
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
                            <Pie data={data.paymentMethods} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                                {data.paymentMethods.map((entry, i) => (
                                    <Cell key={i} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-2 space-y-1.5">
                        {data.paymentMethods.map((m) => (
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
                        <BarChart data={data.categoryRevenue}>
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
                            {data.topTests.map((test) => (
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
