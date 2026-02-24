'use client';

import { useState } from 'react';
import { MOCK_BARCODE_RESULT } from '@/constants/sample-lifecycle';

export default function BarcodeReprintPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [result, setResult] = useState<typeof MOCK_BARCODE_RESULT | null>(null);
    const [printQueue, setPrintQueue] = useState<string[]>([]);

    const handleSearch = () => {
        if (!searchQuery.trim()) return;
        // Simulate barcode lookup
        if (searchQuery.includes('90231') || searchQuery.includes('DH-40281')) {
            setResult(MOCK_BARCODE_RESULT);
        } else {
            setResult(null);
            alert('Sample not found. Try S-90231 or DH-40281.');
        }
    };

    const handlePrint = () => {
        if (result) {
            setPrintQueue(prev => [...prev, result.sampleId]);
            alert(`Barcode label for ${result.sampleId} sent to print queue.`);
        }
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Barcode Reprint</h1>
                <p className="text-sm text-slate-500 mt-1">Search and reprint accession barcode labels.</p>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5 mb-6">
                <div className="flex gap-3">
                    <div className="relative flex-1">
                        <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">qr_code_scanner</span>
                        <input type="text" placeholder="Scan or type Sample ID, Patient ID..." className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
                    </div>
                    <button onClick={handleSearch} className="px-5 py-3 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors">
                        <span className="material-icons text-sm mr-1 align-middle">search</span>Search
                    </button>
                </div>
                <p className="text-xs text-slate-400 mt-2">Try: S-90231 or DH-40281</p>
            </div>

            {result ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Sample Details */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Sample Details</h3>
                        <div className="space-y-3.5">
                            {[
                                { label: 'Sample ID', value: result.sampleId, icon: 'science' },
                                { label: 'Patient', value: `${result.patientName} (${result.pid})`, icon: 'person' },
                                { label: 'Test Type', value: result.testType, icon: 'biotech' },
                                { label: 'Lab No', value: result.labNo, icon: 'tag' },
                                { label: 'Collected', value: `${result.collectedAt} by ${result.collectedBy}`, icon: 'schedule' },
                                { label: 'Accessioned', value: result.accessionedAt, icon: 'verified' },
                            ].map((row) => (
                                <div key={row.label} className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                                        <span className="material-icons text-sm text-slate-400">{row.icon}</span>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400">{row.label}</p>
                                        <p className="text-sm font-medium text-slate-700">{row.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Label Preview */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Label Preview</h3>
                        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-5 mb-5">
                            <div className="flex items-start gap-4">
                                <div className={`w-3 h-16 rounded-full ${result.tubeColorClass}`} />
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-sm font-bold text-slate-800">{result.sampleId}</p>
                                        <p className="text-xs text-slate-400">{result.labNo}</p>
                                    </div>
                                    <p className="text-xs text-slate-600 mb-1">{result.patientName} • {result.pid}</p>
                                    <p className="text-xs text-slate-500 mb-2">{result.testType}</p>
                                    <div className="flex gap-1">{result.testCodes.map(c => <span key={c} className="text-[9px] bg-white text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">{c}</span>)}</div>
                                </div>
                            </div>
                            {/* Barcode */}
                            <div className="flex justify-center mt-4 gap-[1px]">
                                {Array.from({ length: 30 }).map((_, i) => (
                                    <div key={i} className="bg-slate-800 rounded-[0.5px]" style={{ width: Math.random() > 0.5 ? 2 : 1, height: 32 }} />
                                ))}
                            </div>
                            <p className="text-center text-[10px] text-slate-400 mt-1">{result.sampleId}</p>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={handlePrint} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors">
                                <span className="material-icons text-sm">print</span>Print Label
                            </button>
                            <button className="px-4 py-2.5 border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors">
                                <span className="material-icons text-sm">download</span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center">
                    <span className="material-icons text-5xl text-slate-200 mb-3">qr_code_scanner</span>
                    <p className="text-slate-400">Search for a sample to view and reprint its barcode label.</p>
                </div>
            )}

            {/* Print Queue */}
            {printQueue.length > 0 && (
                <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="material-icons text-emerald-600">print</span>
                        <p className="text-sm font-bold text-emerald-700">Print Queue ({printQueue.length})</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        {printQueue.map((id, i) => (
                            <span key={i} className="text-xs bg-white text-emerald-700 px-2 py-1 rounded-lg border border-emerald-200 font-medium">{id}</span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
