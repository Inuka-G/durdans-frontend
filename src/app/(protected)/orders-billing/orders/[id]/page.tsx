'use client';

import React, { useMemo, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import type { TestOrder } from '@/types/orders-billing';
import { formatCurrency, ORDER_STATUS_COLORS, formatDate } from '@/constants/orders-billing';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockOrders: TestOrder[] = [
    {
        id: '1', orderId: 'ORD-55210', patientId: 'DH-88291',
        patientName: 'Anura Kumara J.', patientAge: 42, patientGender: 'Male',
        orderDate: '2023-10-24',
        tests: [
            { testId: '1', testCode: 'LBT-001', testName: 'Complete Blood Count (CBC)', category: 'Hematology', price: 1200 },
            { testId: '2', testCode: 'LBT-042', testName: 'Lipid Profile', category: 'Biochemistry', price: 2450 },
            { testId: '3', testCode: 'LBT-011', testName: 'Fasting Blood Sugar (FBS)', category: 'Biochemistry', price: 850 },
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
    {
        id: '3', orderId: 'ORD-55212', patientId: 'DH-77102',
        patientName: 'Kamala Perera', patientAge: 58, patientGender: 'Female',
        orderDate: '2023-10-23',
        tests: [
            { testId: '6', testCode: 'LBT-001', testName: 'Complete Blood Count (CBC)', category: 'Hematology', price: 1200 },
            { testId: '7', testCode: 'LBT-008', testName: 'Urine Full Report', category: 'Urinalysis', price: 950 },
        ],
        status: 'COMPLETED', subtotal: 2150, serviceCharge: 107.5, discount: 0, totalAmount: 2257.5,
    },
    {
        id: '4', orderId: 'ORD-55213', patientId: 'DH-65234',
        patientName: 'Rohan Fernando', patientAge: 45, patientGender: 'Male',
        orderDate: '2023-10-23',
        tests: [{ testId: '8', testCode: 'LBT-042', testName: 'Lipid Profile', category: 'Biochemistry', price: 2450 }],
        status: 'COMPLETED', subtotal: 2450, serviceCharge: 122.5, discount: 0, totalAmount: 2572.5,
    },
    {
        id: '5', orderId: 'ORD-55214', patientId: 'DH-54112',
        patientName: 'Nimal Silva', patientAge: 30, patientGender: 'Male',
        orderDate: '2023-10-22',
        tests: [
            { testId: '9', testCode: 'LBT-011', testName: 'Fasting Blood Sugar (FBS)', category: 'Biochemistry', price: 850 },
            { testId: '10', testCode: 'LBT-005', testName: 'HbA1c', category: 'Biochemistry', price: 1800 },
        ],
        status: 'PENDING', subtotal: 2650, serviceCharge: 132.5, discount: 0, totalAmount: 2782.5,
    },
    {
        id: '6', orderId: 'ORD-55215', patientId: 'DH-43201',
        patientName: 'Sunethra Jayawardena', patientAge: 62, patientGender: 'Female',
        orderDate: '2023-10-22',
        tests: [
            { testId: '11', testCode: 'LBT-001', testName: 'Complete Blood Count (CBC)', category: 'Hematology', price: 1200 },
            { testId: '12', testCode: 'LBT-042', testName: 'Lipid Profile', category: 'Biochemistry', price: 2450 },
            { testId: '13', testCode: 'LBT-012', testName: 'Vitamin D', category: 'Biochemistry', price: 3500 },
        ],
        status: 'IN_PROGRESS', subtotal: 7150, serviceCharge: 357.5, discount: 0, totalAmount: 7507.5,
    },
];

// ─── Page Component ───────────────────────────────────────────────────────────

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const [isCancelling, setIsCancelling] = useState(false);
    const [isCancelled, setIsCancelled] = useState(false);

    const order = useMemo(() => {
        return mockOrders.find(o => o.id === resolvedParams.id);
    }, [resolvedParams.id]);

    const handleCancelOrder = () => {
        setIsCancelled(true);
        setIsCancelling(false);
    };

    if (!order) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300">search_off</span>
                <h2 className="text-xl font-bold text-slate-700">Order Not Found</h2>
                <p className="text-sm text-slate-400">No order matching ID: {resolvedParams.id}</p>
                <button
                    onClick={() => router.push('/orders-billing/orders')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary border border-primary/30 rounded-xl hover:bg-primary/5 transition-colors"
                >
                    Return to Orders List
                </button>
            </div>
        );
    }

    const canCancel = order.status === 'PENDING' && !isCancelled;

    return (
        <div>
            {/* Header / Nav */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={() => router.push('/orders-billing/orders')}
                    className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
                >
                    <span className="material-icons text-lg">arrow_back</span>
                    Back to Orders
                </button>

                {/* Cancel Order button — only for PENDING */}
                {canCancel && (
                    <div className="flex items-center gap-2">
                        {isCancelling ? (
                            <div className="flex gap-2 items-center bg-white border border-red-100 p-1 rounded-xl shadow-sm">
                                <span className="text-xs font-bold text-red-500 px-2 uppercase tracking-tight">Confirm cancel?</span>
                                <button
                                    onClick={() => setIsCancelling(false)}
                                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                                >
                                    No
                                </button>
                                <button
                                    onClick={handleCancelOrder}
                                    className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Yes, Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsCancelling(true)}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                            >
                                <span className="material-icons text-lg">delete_outline</span>
                                Cancel Order
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Main Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">

                {/* Banner */}
                <div className={`${isCancelled ? 'bg-slate-600' : 'bg-primary'} p-8 text-white flex justify-between items-center transition-colors duration-500`}>
                    <div>
                        <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Laboratory Order</p>
                        <h1 className="text-3xl font-bold">{order.orderId}</h1>
                    </div>
                    <span className={`inline-flex items-center px-4 py-1.5 rounded-xl text-sm font-bold ${isCancelled ? 'bg-slate-200 text-slate-700' : 'bg-white/20 text-white border border-white/30'}`}>
                        {isCancelled ? 'VOIDED' : order.status.replace('_', ' ')}
                    </span>
                </div>

                <div className="p-8">
                    {/* Cancelled Alert */}
                    {isCancelled && (
                        <div className="mb-8 border border-red-200 bg-red-50 rounded-2xl p-6 flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                                <span className="material-icons text-red-600">error_outline</span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-red-800 font-bold text-lg">Order Successfully Cancelled</h3>
                                <p className="text-red-600 text-sm mt-1 leading-relaxed">
                                    This order was cancelled on <strong>{new Date().toLocaleDateString()}</strong>.
                                    The lab records have been updated and this order will no longer appear in the daily processing queue.
                                </p>
                                <button
                                    onClick={() => router.push('/orders-billing')}
                                    className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors"
                                >
                                    Return to Dashboard
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Patient Info Grid */}
                    <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 bg-slate-50/60 p-6 rounded-2xl border border-slate-100 transition-opacity ${isCancelled ? 'opacity-50' : ''}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                                <span className="material-icons text-blue-600">person</span>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient</p>
                                <p className="font-bold text-slate-800">{order.patientName}</p>
                                <p className="text-xs text-slate-400">{order.patientId}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                                <span className="material-icons text-violet-600">badge</span>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Details</p>
                                <p className="font-bold text-slate-800">{order.patientAge}Y / {order.patientGender}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                <span className="material-icons text-amber-600">calendar_today</span>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order Date</p>
                                <p className="font-bold text-slate-800">{formatDate(order.orderDate)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className={`mb-6 ${isCancelled ? 'opacity-40' : ''}`}>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Order Status</p>
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-bold ${ORDER_STATUS_COLORS[order.status]}`}>
                            {order.status.replace('_', ' ')}
                        </span>
                    </div>

                    {/* Ordered Tests Table */}
                    <div className={isCancelled ? 'opacity-40 grayscale pointer-events-none' : ''}>
                        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <span className="material-icons text-primary">science</span>
                            Ordered Tests
                        </h3>
                        <div className="border border-slate-100 rounded-2xl overflow-hidden">
                            <table className="w-full text-sm text-left border-collapse">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                        <th className="px-5 py-3">Test Code</th>
                                        <th className="px-4 py-3">Test Name</th>
                                        <th className="px-4 py-3">Category</th>
                                        <th className="px-4 py-3 text-right">Price (LKR)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.tests.map((test) => (
                                        <tr key={test.testId} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                            <td className="px-5 py-3 font-semibold text-primary">{test.testCode}</td>
                                            <td className="px-4 py-3 font-medium text-slate-700">{test.testName}</td>
                                            <td className="px-4 py-3 text-slate-500">{test.category}</td>
                                            <td className="px-4 py-3 text-right font-semibold text-slate-700">{test.price.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-slate-50 border-t border-slate-100">
                                    <tr>
                                        <td colSpan={3} className="px-4 py-3 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Subtotal</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatCurrency(order.subtotal)}</td>
                                    </tr>
                                    <tr>
                                        <td colSpan={3} className="px-4 py-3 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Service Charge (5%)</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatCurrency(order.serviceCharge)}</td>
                                    </tr>
                                    <tr className="bg-primary/5">
                                        <td colSpan={3} className="px-4 py-4 text-right text-xs font-black text-primary uppercase tracking-wider">Total Amount</td>
                                        <td className="px-4 py-4 text-right text-lg font-black text-primary">{formatCurrency(order.totalAmount)}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
