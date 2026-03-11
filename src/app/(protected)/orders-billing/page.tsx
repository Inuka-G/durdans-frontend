'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { TestOrder, Bill } from '@/types/orders-billing';
import { formatCurrency, ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS } from '@/constants/orders-billing';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockOrders: TestOrder[] = [
    {
        id: '1', orderId: 'ORD-55210', patientId: 'DH-88291',
        patientName: 'Anura Kumara J.', patientAge: 42, patientGender: 'Male',
        orderDate: '2023-10-24',
        tests: [
            { testId: '1', testCode: 'LBT-001', testName: 'CBC', category: 'Hematology', price: 1200 },
            { testId: '2', testCode: 'LBT-042', testName: 'Lipid Profile', category: 'Biochemistry', price: 2450 },
            { testId: '3', testCode: 'LBT-011', testName: 'FBS', category: 'Biochemistry', price: 850 },
        ],
        status: 'IN_PROGRESS', subtotal: 4500, serviceCharge: 225, discount: 0, totalAmount: 4725,
    },
    {
        id: '2', orderId: 'ORD-55211', patientId: 'DH-88302',
        patientName: 'Nilmini Perera', patientAge: 35, patientGender: 'Female',
        orderDate: '2023-10-24',
        tests: [
            { testId: '4', testCode: 'LBT-005', testName: 'HbA1c', category: 'Biochemistry', price: 1800 },
            { testId: '5', testCode: 'LBT-012', testName: 'Vitamin D', category: 'Biochemistry', price: 3500 },
        ],
        status: 'PENDING', subtotal: 5300, serviceCharge: 265, discount: 0, totalAmount: 5565,
    },
];

const mockBills: Bill[] = [
    {
        id: '1', billId: 'INV-99042', orderId: 'ORD-55210',
        patientId: 'DH-88291', patientName: 'Anura Kumara J.',
        patientPhone: '+94 77 123 4567', orderDate: '2023-10-24', billDate: '2023-10-24',
        tests: [{ testCode: 'LBT-001', testName: 'Complete Blood Count (CBC)', quantity: 1, unitPrice: 1200, totalPrice: 1200 }],
        subtotal: 4500, serviceCharge: 0, discount: 0, totalAmount: 4500,
        paidAmount: 4500, outstandingAmount: 0, paymentStatus: 'PAID', payments: [],
    },
    {
        id: '2', billId: 'INV-99043', orderId: 'ORD-55211',
        patientId: 'DH-88302', patientName: 'Nilmini Perera',
        patientPhone: '+94 77 987 6543', orderDate: '2023-10-24', billDate: '2023-10-24',
        tests: [], subtotal: 12800, serviceCharge: 0, discount: 0, totalAmount: 12800,
        paidAmount: 5000, outstandingAmount: 7800, paymentStatus: 'PARTIAL', payments: [],
    },
];

// ─── Stats per period ─────────────────────────────────────────────────────────

type Period = '7' | '30' | '90';

type PeriodStats = {
    testOrdersToday: number;
    overduePayments: number;
    partialPayments: number;
    totalRevenueToday: number;
    trend: string;
};

const STATS_BY_PERIOD: Record<Period, PeriodStats> = {
    '7': { testOrdersToday: 124, overduePayments: 18, partialPayments: 12, totalRevenueToday: 452300, trend: '+8%' },
    '30': { testOrdersToday: 540, overduePayments: 42, partialPayments: 35, totalRevenueToday: 1920000, trend: '+12%' },
    '90': { testOrdersToday: 1620, overduePayments: 98, partialPayments: 87, totalRevenueToday: 5840000, trend: '+15%' },
};

// ─── Page Component ───────────────────────────────────────────────────────────

export default function OrdersBillingDashboard() {
    const router = useRouter();
    const [period, setPeriod] = useState<Period>('7');
    const stats = STATS_BY_PERIOD[period];

    const periodLabels: Record<Period, string> = { '7': 'Last 7 days', '30': 'Last 30 days', '90': 'Last 90 days' };

    const cyclePeriod = () => {
        setPeriod((p) => (p === '7' ? '30' : p === '30' ? '90' : '7'));
    };

    return (
        <div>
            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Orders & Billing Dashboard</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage laboratory test orders, billing statuses, and financial summaries.
                    </p>
                </div>
                <button
                    onClick={cyclePeriod}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                    <span className="material-icons text-lg">calendar_today</span>
                    {periodLabels[period]}
                </button>
            </div>

            {/* ── Stats Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {/* Test Orders */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                            <span className="material-icons text-blue-600">science</span>
                        </div>
                        {stats.trend && (
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                {stats.trend}
                            </span>
                        )}
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{stats.testOrdersToday}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Test Orders</p>
                </div>

                {/* Overdue Payments */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center">
                            <span className="material-icons text-red-600">error_outline</span>
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{stats.overduePayments}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Overdue Payments</p>
                </div>

                {/* Partial Payments */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">
                            <span className="material-icons text-amber-600">hourglass_top</span>
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{stats.partialPayments}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Partial Payments</p>
                </div>

                {/* Revenue */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center">
                            <span className="material-icons text-emerald-600">payments</span>
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{formatCurrency(stats.totalRevenueToday)}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Total Revenue</p>
                </div>
            </div>

            {/* ── Action Buttons ── */}
            <div className="flex gap-3 mb-8">
                <button
                    onClick={() => router.push('/orders-billing/create-order')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors shadow-sm"
                >
                    <span className="material-icons text-lg">add_shopping_cart</span>
                    Create New Test Order
                </button>
                <button
                    onClick={() => router.push('/orders-billing/bills')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors"
                >
                    <span className="material-icons text-lg">credit_card</span>
                    Record Payment
                </button>
            </div>

            {/* ── Recent Test Orders ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-8">
                <div className="flex items-center justify-between p-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800">Recent Test Orders</h2>
                    <button
                        onClick={() => router.push('/orders-billing/orders')}
                        className="text-sm font-semibold text-primary hover:underline"
                    >
                        View All →
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Order ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Tests</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Total</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mockOrders.map((order) => (
                                <tr key={order.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                    <td className="px-5 py-3 font-semibold text-slate-700">{order.orderId}</td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-slate-700">{order.patientName}</p>
                                        <p className="text-xs text-slate-400">{order.patientId}</p>
                                    </td>
                                    <td className="px-4 py-3 text-slate-500">{order.tests.map(t => t.testName).join(', ')}</td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${ORDER_STATUS_COLORS[order.status]}`}>
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-slate-700">{formatCurrency(order.totalAmount)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            onClick={() => router.push(`/orders-billing/orders/${order.id}`)}
                                            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                        >
                                            View Order
                                            <span className="material-icons text-sm">arrow_forward</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Recent Bills ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                <div className="flex items-center justify-between p-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800">Recent Bills</h2>
                    <button
                        onClick={() => router.push('/orders-billing/bills')}
                        className="text-sm font-semibold text-primary hover:underline"
                    >
                        View All →
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Bill ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Total</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Paid</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Outstanding</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mockBills.map((bill) => (
                                <tr key={bill.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                    <td className="px-5 py-3 font-semibold text-slate-700">{bill.billId}</td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-slate-700">{bill.patientName}</p>
                                        <p className="text-xs text-slate-400">{bill.patientId}</p>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatCurrency(bill.totalAmount)}</td>
                                    <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(bill.paidAmount)}</td>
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
                                        <button
                                            onClick={() => router.push(`/orders-billing/bills/${bill.id}`)}
                                            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                        >
                                            View Bill
                                            <span className="material-icons text-sm">arrow_forward</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
