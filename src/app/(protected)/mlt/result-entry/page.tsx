'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MOCK_RESULT_ENTRY, FLAG_COLORS } from '@/constants/sample-lifecycle';

export default function ResultEntryPage() {
    const router = useRouter();
    const { sample, results: initialResults } = MOCK_RESULT_ENTRY;
    const [results, setResults] = useState(initialResults);
    const [mltNotes, setMltNotes] = useState('');
    const [criticalNotified, setCriticalNotified] = useState(false);

    const hasCritical = results.some(r => r.isCritical);

    const handleResultChange = useCallback((parameterId: string, value: string) => {
        setResults(prev => prev.map(r => r.parameterId === parameterId ? { ...r, result: value } : r));
    }, []);

    const handleSaveDraft = () => {
        alert('Draft saved successfully.');
    };

    const handleSubmit = () => {
        if (hasCritical && !criticalNotified) {
            alert('Please confirm critical result notification before submitting.');
            return;
        }
        alert(`Results submitted for verification — ${sample.sampleId}`);
        router.push('/mlt/worklist');
    };

    return (
        <div className="max-w-5xl mx-auto">
            <div className="mb-6">
                <Link href="/mlt/worklist" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary transition-colors mb-2">
                    <span className="material-icons text-base">chevron_left</span>Back to Worklist
                </Link>
                <h1 className="text-2xl font-bold text-slate-800">Result Entry</h1>
                <p className="text-sm text-slate-500 mt-1">Enter test results for sample {sample.sampleId}.</p>
            </div>

            {/* Critical Alert */}
            {hasCritical && (
                <div className="bg-red-50 border border-red-200 rounded-2xl px-5 py-3 mb-6 flex items-center gap-3">
                    <span className="material-icons text-red-600">warning</span>
                    <div>
                        <p className="text-sm font-bold text-red-700">Critical Results Detected</p>
                        <p className="text-xs text-red-600">One or more parameters have critical values. Clinician notification is required before submission.</p>
                    </div>
                </div>
            )}

            {/* Sample Info Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-lg font-bold text-primary">{sample.sampleId}</p>
                        <p className="text-sm text-slate-500">{sample.patient.name} • {sample.patient.pid} • {sample.patient.age}Y {sample.patient.gender}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-semibold text-slate-700">{sample.testType}</p>
                        <p className="text-xs text-slate-400">{sample.department}</p>
                    </div>
                </div>
            </div>

            {/* Results Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">Parameter</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Result</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Unit</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Reference Range</th>
                                <th className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">Flag</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((r) => (
                                <tr key={r.parameterId} className={`border-b border-slate-50 last:border-0 ${r.isCritical ? 'bg-red-50/50' : 'hover:bg-slate-50/50'} transition-colors`}>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-2">
                                            {r.isCritical && <span className="material-icons text-red-500 text-sm">error</span>}
                                            <span className="font-medium text-slate-700">{r.parameterName}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <input type="text" value={String(r.result)} onChange={(e) => handleResultChange(r.parameterId, e.target.value)} className={`w-28 px-3 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${r.isCritical ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'}`} />
                                    </td>
                                    <td className="px-4 py-3 text-slate-500">{r.unit}</td>
                                    <td className="px-4 py-3 text-slate-500">{r.referenceRangeLow} — {r.referenceRangeHigh}</td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${FLAG_COLORS[r.flag]}`}>
                                            {r.flag.replace('_', ' ')}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Notes & Critical Notification */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <label className="text-sm font-bold text-slate-600 mb-2 block">MLT Notes</label>
                    <textarea rows={3} value={mltNotes} onChange={(e) => setMltNotes(e.target.value)} placeholder="Add any observations or comments..." className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none" />
                </div>
                {hasCritical && (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                        <label className="text-sm font-bold text-slate-600 mb-2 block">Critical Result Notification</label>
                        <label className="flex items-start gap-3 cursor-pointer mt-3">
                            <input type="checkbox" checked={criticalNotified} onChange={(e) => setCriticalNotified(e.target.checked)} className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary/20 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-slate-700">I confirm the attending clinician has been notified of critical results</p>
                                <p className="text-xs text-slate-400 mt-0.5">Required before submission for patient safety compliance.</p>
                            </div>
                        </label>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
                <button onClick={handleSaveDraft} className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors">
                    <span className="material-icons text-sm">save</span>Save Draft
                </button>
                <button onClick={handleSubmit} className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors">
                    <span className="material-icons text-sm">send</span>Submit for Verification
                </button>
            </div>
        </div>
    );
}
