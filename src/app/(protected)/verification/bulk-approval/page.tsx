"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { mockInstrumentBatches } from "@/constants/sample-lifecycle";
import { InstrumentBatch } from "@/types/sample-lifecycle";

const connectivityStatus = [
    { name: "Main Lab A", online: true },
    { name: "Hematology Hub", online: true },
    { name: "STAT Station", online: true },
];

export default function BulkApprovalPage() {
    const router = useRouter();
    const [batches, setBatches] = useState<InstrumentBatch[]>(mockInstrumentBatches);
    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("All Departments");

    // ── Filter logic ──────────────────────────────────────────
    const filteredBatches = useMemo(() => {
        return batches.filter((b) => {
            const matchesSearch =
                search.trim() === "" ||
                b.name.toLowerCase().includes(search.toLowerCase()) ||
                b.instrumentId.toLowerCase().includes(search.toLowerCase());

            const matchesDept =
                department === "All Departments" ||
                b.department.toLowerCase() === department.toLowerCase();

            return matchesSearch && matchesDept;
        });
    }, [batches, search, department]);

    const selectedBatches = batches.filter((b) => b.isSelected);
    const totalSafeForApproval = selectedBatches.reduce(
        (sum, b) => sum + b.normalResults, 0
    );
    const totalExceptions = selectedBatches.reduce(
        (sum, b) => sum + b.exceptions, 0
    );

    const toggleBatch = (id: string) => {
        setBatches((prev) =>
            prev.map((b) => b.id === id ? { ...b, isSelected: !b.isSelected } : b)
        );
    };

    const selectAll = () => {
        setBatches((prev) => prev.map((b) => ({
            ...b,
            isSelected: b.qcStatus === "PASSED" ? true : b.isSelected,
        })));
    };

    const clearSelection = () => {
        setBatches((prev) => prev.map((b) => ({ ...b, isSelected: false })));
    }

    const handleApprove = () => {
        alert(`Approved ${selectedBatches.length} batches with ${totalSafeForApproval} samples.`);
        router.push("/verification/pending");
    };

    return (
        <div className="flex flex-col h-full space-y-6">

            {/* Page Title Row */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Bulk Verification & Batch Approval</h1>
                    <p className="text-sm text-slate-500 mt-1">Lab Management Module</p>
                </div>

                {/* Shift Info */}
                <div className="text-right">
                    <div className="text-xs text-slate-500 font-medium">
                        Shift: 08:00 - 16:00 <span className="mx-1">|</span> Manager: Dr. Perera
                    </div>
                    <div className="mt-2 text-right">
                        <div className="flex items-center justify-end gap-3 mb-1.5">
                            <span className="text-[11px] font-bold text-slate-500 tracking-wide uppercase">Shift Progress: 75%</span>
                            <span className="text-[11px] font-bold text-slate-500 tracking-wide uppercase">455/600 Samples</span>
                        </div>
                        <div className="w-56 h-1.5 bg-slate-200 rounded-full overflow-hidden ml-auto">
                            <div className="w-[75%] h-full bg-primary rounded-full" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative">
                    <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                    <input
                        type="text"
                        placeholder="Search instrument..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-56 bg-white"
                    />
                </div>

                <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="py-2 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white text-slate-600 outline-none"
                >
                    <option>All Departments</option>
                    <option>Biochemistry</option>
                    <option>Hematology</option>
                    <option>Immunology</option>
                    <option>Clinical Chem</option>
                </select>

                <div className="flex-1" />

                <button
                    onClick={selectAll}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold bg-white text-slate-600 hover:bg-slate-50 transition-colors"
                >
                    Select All Batches
                </button>
                <span className="text-xs text-slate-500 font-medium">
                    Showing {filteredBatches.length} active instrument runs
                </span>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6 items-start pb-20">

                {/* Instrument Cards Grid */}
                <div>
                    {filteredBatches.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200/60 p-12 text-center text-slate-400 text-sm shadow-sm">
                            No instruments found matching your search.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredBatches.map((batch: InstrumentBatch) => (
                                <div
                                    key={batch.id}
                                    onClick={() => batch.qcStatus === "PASSED" && toggleBatch(batch.id)}
                                    className={`bg-white rounded-xl p-4 relative transition-colors shadow-sm ${batch.isSelected ? 'border-2 border-primary' : 'border border-slate-200/60 hover:border-slate-300'} ${batch.qcStatus === "PASSED" ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'} `}
                                >
                                    {/* Checkbox */}
                                    <div className="absolute top-4 left-4">
                                        <input
                                            type="checkbox"
                                            checked={batch.isSelected}
                                            onChange={() => toggleBatch(batch.id)}
                                            disabled={batch.qcStatus === "PENDING"}
                                            className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-300 cursor-pointer"
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </div>

                                    {/* Name + QC Badge */}
                                    <div className="flex items-start justify-between pl-8 mb-2">
                                        <div>
                                            <div className="text-sm font-bold text-slate-800">
                                                {batch.name}
                                            </div>
                                            <div className="text-[11px] text-slate-400 mt-0.5">
                                                ID: {batch.instrumentId} • {batch.department}
                                            </div>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${batch.qcStatus === "PASSED" ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {batch.qcStatus === "PASSED" ? "● QC PASSED" : "○ QC PENDING"}
                                        </span>
                                    </div>

                                    {/* Stats */}
                                    <div className="grid grid-cols-2 gap-4 mt-5 pl-8">
                                        <div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                Total Samples
                                            </div>
                                            <div className="text-2xl font-bold text-slate-800 mt-0.5">
                                                {batch.totalSamples}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                Normal Results
                                            </div>
                                            <div className="text-2xl font-bold text-primary mt-0.5">
                                                {batch.normalResults}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Exceptions */}
                                    <div className="mt-4 pl-8 pt-4 border-t border-slate-100">
                                        {batch.qcStatus === "PENDING" ? (
                                            <span className="text-xs text-slate-500">
                                                Complete QC Run to enable verification
                                            </span>
                                        ) : batch.exceptions === 0 ? (
                                            <div className="flex items-center gap-1.5">
                                                <span className="material-icons text-emerald-500 text-[16px]">check_circle</span>
                                                <span className="text-xs text-emerald-600 font-bold">All Clear</span>
                                                <span className="text-xs text-slate-400 ml-1">No exceptions</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5">
                                                <span className="material-icons text-amber-500 text-[16px]">warning</span>
                                                <span className="text-xs text-amber-600 font-bold">
                                                    {batch.exceptions} Exception{batch.exceptions > 1 ? "s" : ""}
                                                </span>
                                                <button
                                                    className="text-xs text-primary font-bold hover:underline ml-auto"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        alert(`Reviewing exceptions for ${batch.name}`);
                                                    }}
                                                >
                                                    Review &rarr;
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Connectivity Panel */}
                <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-slate-200/60 shadow-sm p-5 sticky top-24">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <span className="material-icons text-primary text-[18px]">wifi</span>
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                            System Connectivity
                        </span>
                    </div>
                    <div className="flex flex-col gap-3.5">
                        {connectivityStatus.map((item) => (
                            <div key={item.name} className="flex items-center justify-between group">
                                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">{item.name}</span>
                                <span className={`w-2.5 h-2.5 rounded-full ${item.online ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-red-500'}`} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Approval Bar */}
            {selectedBatches.length > 0 && (
                <div className="fixed bottom-6 left-[280px] right-8 bg-white border border-slate-200 rounded-xl p-4 flex items-center shadow-[0_10px_30px_-10px_rgba(0,0,0,0.1)] z-40 gap-8">
                    <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Selected Batches</div>
                        <div className="text-base font-bold text-slate-800 mt-0.5">{selectedBatches.length} Batches Selected</div>
                    </div>
                    <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Safe for Approval</div>
                        <div className="text-base font-bold text-emerald-600 mt-0.5">{totalSafeForApproval} Samples</div>
                    </div>
                    <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Held for Review</div>
                        <div className="text-base font-bold text-red-600 mt-0.5">{totalExceptions} Exceptions</div>
                    </div>

                    <div className="flex-1" />

                    <button
                        onClick={clearSelection}
                        className="px-5 py-2.5 text-sm font-bold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        Clear Selection
                    </button>
                    <button
                        onClick={handleApprove}
                        className="px-5 py-2.5 text-sm font-bold border-none rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm shadow-primary/30"
                    >
                        <span className="material-icons text-[18px]">check_circle</span>
                        Approve Batches
                    </button>
                </div>
            )}
        </div>
    );
}
