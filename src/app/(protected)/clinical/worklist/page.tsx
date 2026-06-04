"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { mockValidationSamples } from "@/constants/sample-lifecycle";
import { ValidationSample } from "@/types/sample-lifecycle";

const ITEMS_PER_PAGE = 8;

export default function ClinicalWorklistPage() {
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return mockValidationSamples.filter((s) => {
            const matchesSearch =
                s.sampleId.toLowerCase().includes(q) ||
                s.patientName.toLowerCase().includes(q) ||
                s.testType.toLowerCase().includes(q) ||
                s.department.toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "All" || s.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [search, statusFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const paginated = filtered.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const totalPending = mockValidationSamples.length;
    const criticalFlags = mockValidationSamples.filter((s) => s.status === "CRITICAL_FLAG").length;

    const handleReview = (sample: ValidationSample) => {
        router.push(`/clinical/review`);
    };

    const getUrgencyBadge = (urgency: string) => {
        switch (urgency) {
            case "STAT":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-red-100 text-red-700">STAT</span>;
            case "URGENT":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-orange-100 text-orange-700">URGENT</span>;
            default:
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">ROUTINE</span>;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "CRITICAL_FLAG":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">CRITICAL FLAG</span>;
            case "ABNORMAL":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-yellow-100 text-yellow-800 border border-yellow-200">ABNORMAL</span>;
            case "PENDING":
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">PENDING</span>;
            default:
                return <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">AUTHORIZED</span>;
        }
    }

    return (
        <div>
            {/* Page Title */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Clinical Validation</h1>
                    <p className="text-sm text-slate-500 mt-1">Authorize verified laboratory results for clinical release.</p>
                </div>
                <div className="relative">
                    <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                    <input
                        type="text"
                        placeholder="Search Sample ID or Patient..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 w-72"
                    />
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <span className="material-icons text-blue-600">verified_user</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">{totalPending}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Pending Authorization</p>
                        <span className="text-[11px] text-slate-400 font-medium">Cases</span>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                            <span className="material-icons text-red-600">warning</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">{criticalFlags}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Critical Flags</p>
                        <span className="text-[11px] text-red-500 font-medium">Require immediate review</span>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                            <span className="material-icons text-emerald-600">schedule</span>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-800">38 mins</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-semibold text-slate-600">Avg Turnaround</p>
                        <span className="text-[11px] text-slate-400 font-medium">Today</span>
                    </div>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">

                {/* Toolbar */}
                <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-2 flex-wrap">
                        {["All", "CRITICAL_FLAG", "ABNORMAL", "PENDING"].map((status) => {
                            const count = status === "All" ? mockValidationSamples.length : mockValidationSamples.filter((s) => s.status === status).length;
                            return (
                                <button
                                    key={status}
                                    onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${statusFilter === status ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}
                                >
                                    {status === "CRITICAL_FLAG" ? "Critical Flag" : status === "ABNORMAL" ? "Abnormal" : status}
                                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${statusFilter === status ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                                        {count}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors">
                        <span className="material-icons text-[18px]">filter_list</span>
                        Filter
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50/50 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-6 py-4 border-b border-slate-100">Sample ID</th>
                                <th className="px-4 py-4 border-b border-slate-100">Patient</th>
                                <th className="px-4 py-4 border-b border-slate-100">Test Type</th>
                                <th className="px-4 py-4 border-b border-slate-100">Department</th>
                                <th className="px-4 py-4 border-b border-slate-100">Status</th>
                                <th className="px-4 py-4 border-b border-slate-100">Urgency</th>
                                <th className="px-4 py-4 border-b border-slate-100">Time Elapsed</th>
                                <th className="px-6 py-4 border-b border-slate-100 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-16 text-slate-400 text-sm">
                                        No cases found matching your search criteria.
                                    </td>
                                </tr>
                            ) : (
                                paginated.map((sample: ValidationSample) => (
                                    <tr
                                        key={sample.id}
                                        className={`border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors ${sample.status === 'CRITICAL_FLAG' ? 'bg-red-50/30' : ''}`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {sample.status === "CRITICAL_FLAG" && (
                                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                                )}
                                                <span className="font-mono text-[13px] font-bold text-slate-700">
                                                    {sample.sampleId}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100">
                                                    <span className="text-[11px] font-bold text-blue-600">{sample.patientInitials}</span>
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-800">{sample.patientName}</div>
                                                    <div className="text-[11px] text-slate-500 mt-0.5">{sample.patientAge} • {sample.patientGender} • {sample.patientIdNo}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-slate-600 font-medium">{sample.testType}</td>
                                        <td className="px-4 py-4">
                                            <span className="px-2.5 py-1 bg-slate-100 rounded-md text-[11px] font-bold text-slate-600">
                                                {sample.department}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            {getStatusBadge(sample.status)}
                                        </td>
                                        <td className="px-4 py-4">
                                            {getUrgencyBadge(sample.urgency)}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <span className="material-icons text-[14px] text-slate-400">schedule</span>
                                                <span className="text-xs font-semibold text-slate-600">{sample.timeElapsed}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleReview(sample)}
                                                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors text-white ${sample.status === "CRITICAL_FLAG" ? "bg-red-600 hover:bg-red-700 shadow-sm shadow-red-500/30" : "bg-primary hover:bg-primary/90 shadow-sm shadow-primary/30"}`}
                                            >
                                                {sample.status === "CRITICAL_FLAG" ? "Urgent Review" : "Review"}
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
                        Showing <strong>{Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filtered.length)}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</strong> of <strong>{filtered.length}</strong> cases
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
