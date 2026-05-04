'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { TestOrder, Bill } from '@/types/orders-billing';
import { formatCurrency, ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS } from '@/constants/orders-billing';
import { getOrders, getOrdersBillingStats } from '@/lib/api';

// ─── Page Component ───────────────────────────────────────────────────────────

export default function OrdersBillingDashboard() {
    const router = useRouter();

    const [orders, setOrders] = useState<TestOrder[]>([]);
    const [stats, setStats] = useState({
        testOrdersToday: 0,
        overduePayments: 0,
        partialPayments: 0,
        totalRevenueToday: 0,
        trend: '0%',
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // WHY: Fetch real data on mount — replaces hardcoded mock arrays
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                const [ordersData, statsData] = await Promise.all([
                    getOrders(0, 5),
                    getOrdersBillingStats(),
                ]);

                // Map backend response to frontend TestOrder type
                const mappedOrders: TestOrder[] = (ordersData?.content || []).map((o: any) => ({
                    id: o.id,
                    orderId: o.orderId,
                    patientId: o.patientId,
                    patientName: o.patientName || o.patientId,
                    patientAge: o.patientAge || 0,
                    patientGender: o.patientGender || '',
                    orderDate: o.orderDate ? new Date(o.orderDate).toLocaleDateString() : '',
                    tests: (o.tests || []).map((t: any) => ({
                        testId: t.testId,
                        testCode: t.testCode || '',
                        testName: t.testName || '',
                        category: t.category || '',
                        price: t.price || 0,
                    })),
                    status: o.status,
                    subtotal: o.subtotal || 0,
                    serviceCharge: o.serviceCharge || 0,
                    discount: o.discount || 0,
                    totalAmount: o.totalAmount || (o.tests || []).reduce((sum: number, t: any) => sum + (t.price || 0), 0),
                }));

                setOrders(mappedOrders);
                setStats({
                    testOrdersToday: Number(statsData?.testOrdersToday ?? 0),
                    overduePayments: Number(statsData?.overduePayments ?? statsData?.pendingPayments ?? 0),
                    partialPayments: Number(statsData?.partialPayments ?? 0),
                    totalRevenueToday: Number(statsData?.totalRevenueToday ?? 0),
                    trend: statsData?.trend ?? '0%',
                });

            } catch (err: any) {
                console.error('Failed to fetch orders billing data:', err);
                setError('Failed to load data. Please refresh the page.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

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
            </div>

            {/* ── Error Message ── */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                    {error}
                </div>
            )}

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
                    <p className="text-xs text-slate-500 mt-0.5">Pending Payments</p>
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
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            <span className="ml-3 text-slate-500 text-sm">Loading orders...</span>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-sm">
                            No orders found.
                        </div>
                    ) : (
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
                                {orders.map((order) => (
                                    <tr key={order.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-5 py-3 font-semibold text-slate-700">{order.orderId}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-700">{order.patientName}</p>
                                            <p className="text-xs text-slate-400">{order.patientId}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {order.tests.map(t => t.testName).join(', ')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${ORDER_STATUS_COLORS[order.status]}`}>
                                                {order.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-slate-700">
                                            {formatCurrency(order.totalAmount)}
                                        </td>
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
                    )}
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
                <div className="text-center py-12 text-slate-400 text-sm">
                    Bills are loaded per order. Click "View Order" to see the bill.
                </div>
            </div>
        </div>
    );
}
