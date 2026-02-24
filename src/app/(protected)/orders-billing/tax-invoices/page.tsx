'use client';

import { useState, useMemo } from 'react';
import type { TaxInvoice, InvoiceStatus } from '@/types/orders-billing';
import { formatCurrency, formatDate, INVOICE_STATUS_COLORS } from '@/constants/orders-billing';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockInvoices: TaxInvoice[] = [
    { id: '1', invoiceNo: 'TAX-2023-00421', billId: 'INV-2023-004521', patientName: 'Anura Kumara Jayantha', patientId: 'DH-88291', issuedDate: '2023-10-25', dueDate: '2023-11-25', subtotal: 4725, taxRate: 18, taxAmount: 850.5, totalWithTax: 5575.5, status: 'ISSUED', issuedBy: 'Dr. Adrian S.' },
    { id: '2', invoiceNo: 'TAX-2023-00420', billId: 'INV-2023-004520', patientName: 'Nilmini Perera', patientId: 'DH-88302', issuedDate: '2023-10-25', dueDate: '2023-11-25', subtotal: 12400, taxRate: 18, taxAmount: 2232, totalWithTax: 14632, status: 'ISSUED', issuedBy: 'Dr. Adrian S.' },
    { id: '3', invoiceNo: 'TAX-2023-00419', billId: 'INV-2023-004519', patientName: 'Maithripala S.', patientId: 'DH-88411', issuedDate: '2023-10-24', dueDate: '2023-11-24', subtotal: 8925, taxRate: 18, taxAmount: 1606.5, totalWithTax: 10531.5, status: 'OVERDUE', issuedBy: 'Admin User' },
    { id: '4', invoiceNo: 'TAX-2023-00418', billId: 'INV-2023-004518', patientName: 'Shirani K.', patientId: 'DH-88450', issuedDate: '2023-10-24', dueDate: '2023-11-24', subtotal: 3200, taxRate: 18, taxAmount: 576, totalWithTax: 3776, status: 'ISSUED', issuedBy: 'Dr. Adrian S.' },
    { id: '5', invoiceNo: 'TAX-2023-00417', billId: 'INV-2023-004517', patientName: 'Kamal Bandara', patientId: 'DH-88399', issuedDate: '2023-10-23', dueDate: '2023-11-23', subtotal: 5355, taxRate: 18, taxAmount: 963.9, totalWithTax: 6318.9, status: 'PENDING', issuedBy: 'Admin User' },
    { id: '6', invoiceNo: 'TAX-2023-00416', billId: 'INV-2023-004516', patientName: 'Rohan Fernando', patientId: 'DH-65234', issuedDate: '2023-10-22', dueDate: '2023-11-22', subtotal: 6510, taxRate: 18, taxAmount: 1171.8, totalWithTax: 7681.8, status: 'ISSUED', issuedBy: 'Dr. Adrian S.' },
    { id: '7', invoiceNo: 'TAX-2023-00415', billId: 'INV-2023-004515', patientName: 'Sandya Fernando', patientId: 'DH-88275', issuedDate: '2023-10-22', dueDate: '2023-11-22', subtotal: 2940, taxRate: 18, taxAmount: 529.2, totalWithTax: 3469.2, status: 'ISSUED', issuedBy: 'Admin User' },
];

type StatusFilter = 'ALL' | InvoiceStatus;
const PAGE_SIZE = 5;

export default function TaxInvoicesPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [currentPage, setCurrentPage] = useState(1);

    // Stats
    const totalInvoices = mockInvoices.length;
    const totalTaxCollected = mockInvoices.filter(i => i.status === 'ISSUED').reduce((s, i) => s + i.taxAmount, 0);
    const pendingInvoices = mockInvoices.filter(i => i.status === 'PENDING' || i.status === 'OVERDUE').length;

    // Filter
    const filtered = useMemo(() => {
        return mockInvoices.filter((inv) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || inv.invoiceNo.toLowerCase().includes(q) || inv.patientName.toLowerCase().includes(q) || inv.patientId.toLowerCase().includes(q) || inv.billId.toLowerCase().includes(q);
            const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [searchQuery, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleSearch = (v: string) => { setSearchQuery(v); setCurrentPage(1); };
    const handleStatus = (v: StatusFilter) => { setStatusFilter(v); setCurrentPage(1); };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Tax Invoices</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage and export tax invoices for compliance</p>
                </div>
                <button
                    onClick={() => alert('Export all invoices feature coming soon!')}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                    <span className="material-icons text-lg">download</span>
                    Export All
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-blue-600">description</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{totalInvoices}</p>
                    <p className="text-xs text-slate-500">Total Invoices</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-emerald-600">receipt_long</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalTaxCollected)}</p>
                    <p className="text-xs text-slate-500">Tax Collected</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center mb-2">
                        <span className="material-icons text-amber-600">pending</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{pendingInvoices}</p>
                    <p className="text-xs text-slate-500">Pending / Overdue</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative flex-1">
                        <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                        <input
                            type="text"
                            placeholder="Search by Invoice No, Patient, Bill ID..."
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                        />
                    </div>
                    <select
                        className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={statusFilter}
                        onChange={(e) => handleStatus(e.target.value as StatusFilter)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="ISSUED">Issued</option>
                        <option value="PENDING">Pending</option>
                        <option value="OVERDUE">Overdue</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Invoice No</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Patient</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Bill ID</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Issued</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Due Date</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Subtotal</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Tax ({mockInvoices[0]?.taxRate || 18}%)</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Total</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Status</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr><td colSpan={10} className="text-center py-12 text-slate-400">No invoices found.</td></tr>
                            ) : (
                                paginated.map((inv) => (
                                    <tr key={inv.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-5 py-3 font-semibold text-primary">{inv.invoiceNo}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-slate-700">{inv.patientName}</p>
                                            <p className="text-xs text-slate-400">{inv.patientId}</p>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">{inv.billId}</td>
                                        <td className="px-4 py-3 text-slate-500">{formatDate(inv.issuedDate)}</td>
                                        <td className="px-4 py-3 text-slate-500">{formatDate(inv.dueDate)}</td>
                                        <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(inv.subtotal)}</td>
                                        <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(inv.taxAmount)}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{formatCurrency(inv.totalWithTax)}</td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${INVOICE_STATUS_COLORS[inv.status]}`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => alert(`Printing ${inv.invoiceNo}...`)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors" title="Print">
                                                    <span className="material-icons text-lg text-primary">print</span>
                                                </button>
                                                <button onClick={() => alert(`Downloading ${inv.invoiceNo}...`)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors" title="Download">
                                                    <span className="material-icons text-lg text-slate-500">download</span>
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
