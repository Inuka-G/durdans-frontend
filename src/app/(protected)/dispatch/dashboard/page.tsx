"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { mockDispatchReports } from "@/constants/sample-lifecycle";
import { DispatchReport, DeliveryMethod } from "@/types/sample-lifecycle";

const ITEMS_PER_PAGE = 10;

const methodIcons: Record<DeliveryMethod, { icon: string; color: string; bg: string; label: string }> = {
    EMAIL: { icon: "mail", color: "text-blue-700", bg: "bg-blue-50", label: "Email" },
    PRINT: { icon: "print", color: "text-emerald-700", bg: "bg-emerald-50", label: "Print" },
    SMS: { icon: "smartphone", color: "text-amber-700", bg: "bg-amber-50", label: "SMS" },
    PORTAL: { icon: "language", color: "text-purple-700", bg: "bg-purple-50", label: "Portal" },
};

export default function DispatchDashboardPage() {
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return mockDispatchReports.filter((r) => {
            const matchesSearch =
                r.reportId.toLowerCase().includes(q) ||
                r.patientName.toLowerCase().includes(q) ||
                r.testName.toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "All" || r.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [search, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const paginated = filtered.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const totalReports = mockDispatchReports.length;
    const deliveredCount = mockDispatchReports.filter((r) => r.status === "DELIVERED").length;
    const failedCount = mockDispatchReports.filter((r) => r.status === "FAILED").length;
    const pendingCount = mockDispatchReports.filter((r) => r.status === "PENDING").length;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "DELIVERED":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">DELIVERED</span>;
            case "FAILED":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">FAILED</span>;
            case "PARTIAL":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">PARTIAL</span>;
            default:
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">PENDING</span>;
        }
    }

    return (
        <div>
            {/* Page Title */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Report Dispatch Dashboard</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage and track authorized laboratory report deliveries.</p>
                </div>
                <div className="relative">
                    <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                    <input
                        type="text"
                        placeholder="Search Report ID or Patient..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 w-72"
                    />
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <span className="material-icons text-blue-600">send</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">{totalReports}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Total Reports</p>
                        <span className="text-[11px] text-slate-400 font-medium">Today</span>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                            <span className="material-icons text-emerald-600">check_circle</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">{deliveredCount}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Delivered</p>
                        <span className="text-[11px] text-emerald-500 font-medium">Successfully sent</span>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                            <span className="material-icons text-amber-600">schedule</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">{pendingCount}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Pending</p>
                        <span className="text-[11px] text-amber-500 font-medium">Awaiting dispatch</span>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                            <span className="material-icons text-red-600">cancel</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">{failedCount}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Failed</p>
                        <span className="text-[11px] text-red-500 font-medium">Require attention</span>
                    </div>
                </div>
            </div>

            {/* Charts + Delivery Methods Row */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 mb-8">

                {/* Dispatch Volume (Mock UI) */}
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 relative">
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Dispatch Volume Today</h3>
                    <p className="text-xs text-slate-500 mb-6">Reports dispatched per hour</p>

                    <div className="h-48 w-full flex items-end justify-between px-2 gap-2 relative">
                        {/* Y-axis labels */}
                        <div className="absolute left-0 top-0 bottom-6 w-8 flex flex-col justify-between text-[10px] text-slate-400 font-medium text-right pr-2">
                            <span>20</span>
                            <span>15</span>
                            <span>10</span>
                            <span>5</span>
                            <span>0</span>
                        </div>

                        {/* Grid lines */}
                        <div className="absolute left-8 right-0 top-0 bottom-6 flex flex-col justify-between z-0">
                            <div className="w-full h-px border-t border-dashed border-slate-200" />
                            <div className="w-full h-px border-t border-dashed border-slate-200" />
                            <div className="w-full h-px border-t border-dashed border-slate-200" />
                            <div className="w-full h-px border-t border-dashed border-slate-200" />
                            <div className="w-full h-px bg-slate-200" />
                        </div>

                        {/* Bars */}
                        <div className="flex-1 flex justify-between items-end h-[calc(100%-24px)] ml-8 z-10">
                            {[
                                { time: '08:00', value: 25 },
                                { time: '09:00', value: 60 },
                                { time: '10:00', value: 40 },
                                { time: '11:00', value: 75 },
                                { time: '12:00', value: 50 },
                                { time: '13:00', value: 90 },
                                { time: '14:00', value: 35 },
                            ].map((bar, i) => (
                                <div key={i} className="flex flex-col items-center gap-2 w-full">
                                    <div className="w-full max-w-[32px] bg-primary rounded-t-md hover:bg-primary/80 transition-colors cursor-pointer relative group" style={{ height: `${bar.value}%` }}>
                                        {/* Tooltip */}
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                            {(bar.value / 100 * 20).toFixed(0)} reports
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">{bar.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Delivery Methods Panel */}
                <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
                    <h3 className="text-sm font-bold text-slate-800 mb-6">Delivery Methods</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {(Object.keys(methodIcons) as DeliveryMethod[]).map((method) => {
                            const m = methodIcons[method];
                            const count = mockDispatchReports.filter((r) =>
                                r.deliveryMethods.includes(method)
                            ).length;
                            return (
                                <div
                                    key={method}
                                    className={`p-4 rounded-xl flex flex-col gap-3 ${m.bg}`}
                                >
                                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                                        <span className={`material-icons text-[16px] ${m.color}`}>{m.icon}</span>
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-slate-800">{count}</div>
                                        <div className="text-xs font-semibold text-slate-500 mt-0.5">{m.label}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Reports Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">

                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-slate-100 bg-slate-50/30 gap-4">
                    <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                        {["All", "PENDING", "DELIVERED", "FAILED"].map((status) => {
                            const count = status === "All" ? mockDispatchReports.length : mockDispatchReports.filter((r) => r.status === status).length;
                            return (
                                <button
                                    key={status}
                                    onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${statusFilter === status ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}
                                >
                                    {status}
                                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${statusFilter === status ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                                        {count}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                    <button className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors w-full sm:w-auto">
                        <span className="material-icons text-[18px]">filter_list</span>
                        Filter
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50/50 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-6 py-4 border-b border-slate-100">Report ID</th>
                                <th className="px-4 py-4 border-b border-slate-100">Patient</th>
                                <th className="px-4 py-4 border-b border-slate-100">Test Name</th>
                                <th className="px-4 py-4 border-b border-slate-100">Authorized</th>
                                <th className="px-4 py-4 border-b border-slate-100">Methods</th>
                                <th className="px-4 py-4 border-b border-slate-100">Status</th>
                                <th className="px-6 py-4 border-b border-slate-100 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-16 text-slate-400 text-sm">
                                        No reports found.
                                    </td>
                                </tr>
                            ) : (
                                paginated.map((report: DispatchReport) => (
                                    <tr key={report.id} className="border-b border-slate-50 last:border-0 bg-white hover:bg-slate-50/50 transition-colors">

                                        {/* Report ID */}
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-[13px] font-bold text-slate-700">
                                                {report.reportId}
                                            </span>
                                        </td>

                                        {/* Patient */}
                                        <td className="px-4 py-4">
                                            <div className="text-sm font-bold text-slate-800">{report.patientName}</div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">{report.patientId}</div>
                                        </td>

                                        {/* Test Name */}
                                        <td className="px-4 py-4 text-[13px] text-slate-600 font-medium">
                                            {report.testName}
                                        </td>

                                        {/* Authorized */}
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-slate-700 font-medium">{report.authorizedDate}</div>
                                            <div className="text-[11px] text-slate-400 mt-0.5">{report.authorizedTime}</div>
                                        </td>

                                        {/* Delivery Methods */}
                                        <td className="px-4 py-4">
                                            <div className="flex gap-1.5">
                                                {report.deliveryMethods.map((method) => {
                                                    const m = methodIcons[method];
                                                    if (!m) return null;
                                                    return (
                                                        <div
                                                            key={method}
                                                            title={m.label}
                                                            className={`w-7 h-7 rounded-md ${m.bg} flex items-center justify-center border border-white/50 cursor-pointer hover:shadow-sm transition-all`}
                                                        >
                                                            <span className={`material-icons text-[14px] ${m.color}`}>{m.icon}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </td>

                                        {/* Status */}
                                        <td className="px-4 py-4">
                                            {getStatusBadge(report.status)}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => router.push(`/dispatch/authorized-reports`)}
                                                className="px-4 py-2 text-xs font-bold rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm shadow-primary/30"
                                            >
                                                View Report
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                    <span className="text-sm text-slate-500">
                        Showing <strong>{Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filtered.length)}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</strong> of <strong>{filtered.length}</strong> reports
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage((p) => p - 1)}
                            disabled={currentPage === 1}
                            className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-md bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <span className="material-icons text-[18px]">chevron_left</span>
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-bold transition-colors ${page === currentPage ? "bg-primary text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            onClick={() => setCurrentPage((p) => p + 1)}
                            disabled={currentPage === totalPages}
                            className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-md bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <span className="material-icons text-[18px]">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
