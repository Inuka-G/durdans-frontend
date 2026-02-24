'use client';

import { useState } from 'react';
import { MOCK_LABELS } from '@/constants/sample-lifecycle';

export default function LabelReprintPage() {
    const [searchQuery, setSearchQuery] = useState('');

    const filtered = MOCK_LABELS.filter((l) => {
        const q = searchQuery.toLowerCase();
        return !q || l.sampleId.toLowerCase().includes(q) || l.patientName.toLowerCase().includes(q) || l.pid.toLowerCase().includes(q);
    });

    const handlePrint = (sampleId: string) => alert(`Printing label for ${sampleId}...`);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Label Reprint</h1>
                <p className="text-sm text-slate-500 mt-1">Search and reprint sample barcode labels.</p>
            </div>

            {/* Search */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                <div className="relative">
                    <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                    <input type="text" placeholder="Search by Sample ID, Patient Name, or PID..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
            </div>

            {/* Label Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filtered.length === 0 ? (
                    <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center text-slate-400">No labels found matching your search.</div>
                ) : filtered.map((label) => (
                    <div key={label.id} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <p className="font-bold text-slate-800">{label.sampleId}</p>
                                <p className="text-sm text-slate-500">{label.patientName} • {label.pid}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-4 h-4 rounded-full ${label.tubeColor} border border-white shadow-sm`} />
                                <span className="text-xs text-slate-400">{label.tubeType}</span>
                            </div>
                        </div>

                        {/* Label Preview */}
                        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-10 rounded-full ${label.tubeColor}`} />
                                <div className="flex-1">
                                    <p className="text-xs font-bold text-slate-700">{label.sampleId}</p>
                                    <p className="text-[10px] text-slate-500">{label.patientName}</p>
                                    <div className="flex gap-1 mt-1">{label.testCodes.map(c => <span key={c} className="text-[9px] bg-white text-slate-500 px-1 py-0.5 rounded border border-slate-200">{c}</span>)}</div>
                                </div>
                                {/* Barcode visual */}
                                <div className="flex gap-[1px]">
                                    {Array.from({ length: 20 }).map((_, i) => (
                                        <div key={i} className={`bg-slate-800 rounded-[0.5px]`} style={{ width: Math.random() > 0.5 ? 2 : 1, height: 28 }} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="text-xs text-slate-400">
                                <span>Collected: {label.collectedAt}</span>
                                <span className="ml-3">Printed: {label.printCount}×</span>
                            </div>
                            <button onClick={() => handlePrint(label.sampleId)} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors">
                                <span className="material-icons text-sm">print</span>Reprint
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
