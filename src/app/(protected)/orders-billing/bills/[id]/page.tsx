'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { formatCurrency, formatDate } from '@/constants/orders-billing';
import { getBillById } from '@/lib/api';

// ─── Page Component ───────────────────────────────────────────────────────────

export default function BillDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);

    const [bill, setBill] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [transactionId] = useState(() => `TXN-${Math.floor(100000 + Math.random() * 900000)}`);
    const [printDate] = useState(() => new Date().toLocaleDateString('en-GB'));
    const [printTime] = useState(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

    useEffect(() => {
        const fetchBill = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getBillById(resolvedParams.id);
                setBill(data);
            } catch (err: any) {
                setError(err?.message || 'Failed to load bill details.');
            } finally {
                setLoading(false);
            }
        };

        fetchBill();
    }, [resolvedParams.id]);

    // ── Loading State ──────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300 animate-spin">progress_activity</span>
                <p className="text-sm text-slate-400 font-medium">Loading bill details...</p>
            </div>
        );
    }

    // ── Error State ────────────────────────────────────────────────────────────
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-red-300">error_outline</span>
                <h2 className="text-xl font-bold text-slate-700">Failed to Load Bill</h2>
                <p className="text-sm text-red-400">{error}</p>
                <button
                    onClick={() => router.push('/orders-billing/bills')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary border border-primary/30 rounded-xl hover:bg-primary/5 transition-colors"
                >
                    Return to Bills List
                </button>
            </div>
        );
    }

    // ── Not Found State ────────────────────────────────────────────────────────
    if (!bill) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300">receipt_long</span>
                <h2 className="text-xl font-bold text-slate-700">Bill Not Found</h2>
                <p className="text-sm text-slate-400">No bill matching ID: {resolvedParams.id}</p>
                <button
                    onClick={() => router.push('/orders-billing/bills')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary border border-primary/30 rounded-xl hover:bg-primary/5 transition-colors"
                >
                    Return to Bills List
                </button>
            </div>
        );
    }

    const statusColors: Record<string, string> = {
        PAID: 'bg-emerald-100 text-emerald-700',
        PARTIAL: 'bg-amber-100 text-amber-700',
        OVERDUE: 'bg-red-100 text-red-700',
    };

    return (
        <div>
            {/* Top Bar — hidden when printing */}
            <style>{`
                @media print {
                    @page { margin: 0; size: auto; }
                    body { margin: 1.5cm; }
                    .print-hidden { display: none !important; }
                }
            `}</style>

            <div className="flex items-center justify-between mb-6 print-hidden">
                <button
                    onClick={() => router.push('/orders-billing/bills')}
                    className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
                >
                    <span className="material-icons text-lg">arrow_back</span>
                    Back to Bills
                </button>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors shadow-sm"
                >
                    <span className="material-icons text-lg">print</span>
                    Print Receipt
                </button>
            </div>

            {/* Receipt Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden max-w-4xl mx-auto">

                {/* Receipt Header */}
                <div className="bg-slate-900 p-10 text-white text-center">
                    <p className="text-blue-400 text-xs font-black uppercase tracking-widest mb-2">Durdans Hospital LIMS</p>
                    <h1 className="text-2xl font-bold">Official Receipt</h1>
                    <p className="text-slate-400 text-xs mt-1">{formatDate(bill.billDate)}</p>
                </div>

                <div className="p-8 md:p-10">
                    {/* Patient Name */}
                    <div className="mb-8 pb-6 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Patient Name</p>
                        <h2 className="text-3xl font-black text-slate-900 uppercase">{bill.patientName}</h2>
                        <p className="text-sm text-slate-500 mt-1">{bill.patientId} • {bill.patientPhone}</p>
                    </div>

                    {/* Bill Meta Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8 border-b border-slate-100">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Bill ID</p>
                            <p className="font-mono font-bold text-slate-700 text-sm">{bill.billId}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Order ID</p>
                            <p className="font-mono font-bold text-slate-700 text-sm">{bill.orderId}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Transaction ID</p>
                            <p className="font-mono font-bold text-slate-700 text-sm">{transactionId}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Issued By</p>
                            <p className="font-bold text-slate-900 text-sm flex items-center gap-1">
                                <span className="material-icons text-base text-emerald-600">verified_user</span>
                                {bill.issuedBy ?? 'System'}
                            </p>
                        </div>
                    </div>

                    {/* Payment Status */}
                    <div className="my-6 flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Payment Status:</span>
                        <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${statusColors[bill.paymentStatus]}`}>
                            {bill.paymentStatus}
                        </span>
                    </div>

                    {/* Itemized Charges */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-4 text-slate-400">
                            <span className="material-icons text-base">receipt_long</span>
                            <span className="text-xs font-bold uppercase tracking-widest">Itemized Charges</span>
                        </div>
                        <div className="border border-slate-100 rounded-2xl overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                        <th className="px-6 py-3">Service / Test Description</th>
                                        <th className="px-6 py-3 text-right">Amount (LKR)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(bill.tests ?? []).map((test: any, index: number) => (
                                        <tr key={index} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 text-slate-700 font-medium">{test.testName ?? test.name}</td>
                                            <td className="px-6 py-4 text-right text-slate-800 font-bold">{(test.price ?? 0).toLocaleString()}.00</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="max-w-xs ml-auto bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <div className="flex justify-between text-sm mb-3">
                            <span className="text-slate-500">Subtotal</span>
                            <span className="font-semibold text-slate-700">{formatCurrency(bill.subtotal)}</span>
                        </div>
                        {bill.serviceCharge > 0 && (
                            <div className="flex justify-between text-sm mb-3">
                                <span className="text-slate-500">Service Charge (5%)</span>
                                <span className="font-semibold text-slate-700">{formatCurrency(bill.serviceCharge)}</span>
                            </div>
                        )}
                        {bill.discount > 0 && (
                            <div className="flex justify-between text-sm mb-3">
                                <span className="text-slate-500">Discount</span>
                                <span className="font-semibold text-emerald-600">-{formatCurrency(bill.discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-sm mb-3 pt-3 border-t border-slate-200">
                            <span className="text-slate-500">Total Bill</span>
                            <span className="font-bold text-slate-800">{formatCurrency(bill.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-3">
                            <span className="text-slate-500">Amount Paid</span>
                            <span className="font-bold text-emerald-600">{formatCurrency(bill.paidAmount)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t-2 border-dashed border-slate-200">
                            <span className="text-xs font-black uppercase tracking-wider text-slate-700">Balance Due</span>
                            <span className={`text-lg font-black ${bill.outstandingAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                {formatCurrency(bill.outstandingAmount)}
                            </span>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-12 flex justify-between items-center border-t border-slate-100 pt-6">
                        <p className="text-xs text-slate-400 italic">Electronically verified document</p>
                        <p className="text-xs text-slate-300 font-mono">{printDate} {printTime}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}