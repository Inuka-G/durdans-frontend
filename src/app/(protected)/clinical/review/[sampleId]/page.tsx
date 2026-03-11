'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';

const labResults = [
    { parameter: 'White Blood Cells (WBC)', result: 14.2, unit: '10³/µL', flag: 'H', referenceRange: '4.0 - 11.0', isAbnormal: true },
    { parameter: 'Hemoglobin (Hb)', result: 13.8, unit: 'g/dL', flag: '—', referenceRange: '13.5 - 17.5', isAbnormal: false },
    { parameter: 'Platelet Count', result: 128, unit: '10³/µL', flag: 'L', referenceRange: '150 - 450', isAbnormal: true },
    { parameter: 'Hematocrit (Hct)', result: 41.2, unit: '%', flag: '—', referenceRange: '41.0 - 50.0', isAbnormal: false },
    { parameter: 'Neutrophils', result: 72.4, unit: '%', flag: '—', referenceRange: '40.0 - 75.0', isAbnormal: false },
    { parameter: 'Lymphocytes', result: 18.1, unit: '%', flag: '—', referenceRange: '20.0 - 45.0', isAbnormal: false },
];

const historicalData = [
    { parameter: 'WBC', current: 14.2, oct20: 11.8, sep15: 9.4 },
    { parameter: 'Hb', current: 13.8, oct20: 14.0, sep15: 14.2 },
    { parameter: 'Plt', current: 128, oct20: 145, sep15: 210 },
];

const trendData = [
    { date: 'Jul', wbc: 8.2, plt: 23 },
    { date: 'Aug', wbc: 9.0, plt: 21 },
    { date: 'Sep', wbc: 9.4, plt: 21 },
    { date: 'Oct', wbc: 11.8, plt: 14.5 },
    { date: 'Today', wbc: 14.2, plt: 12.8 },
];

export default function ClinicalReviewPage({ params }: { params: { sampleId: string } }) {
    const router = useRouter();
    const sampleId = params.sampleId;
    const [interpretation, setInterpretation] = useState('');
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [returnReason, setReturnReason] = useState('');
    const [isUrgent, setIsUrgent] = useState(false);
    const [showSignModal, setShowSignModal] = useState(false);
    const [signed, setSigned] = useState(false);

    const handleAuthorize = () => {
        if (!interpretation.trim()) {
            alert('Please enter a clinical interpretation before authorizing.');
            return;
        }
        setShowSignModal(true);
    };

    const handleConfirmSign = () => {
        setSigned(true);
        setShowSignModal(false);
        setTimeout(() => {
            alert(`Case ${sampleId} authorized and released successfully.`);
            router.push('/clinical/worklist');
        }, 800);
    };

    const handleReturn = () => {
        if (!returnReason.trim()) {
            alert('Please enter a reason for returning.');
            return;
        }
        alert(`Case returned for verification. Reason: ${returnReason}`);
        setShowReturnModal(false);
        router.push('/clinical/worklist');
    };

    return (
        <div className="flex flex-col h-full space-y-6">

            {/* ── Return Modal ── */}
            {showReturnModal && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity"
                    onClick={() => setShowReturnModal(false)}
                >
                    <div
                        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Return for Verification</h3>
                                <p className="text-xs text-slate-500 mt-1">Case {sampleId} will be returned to the MLT queue</p>
                            </div>
                            <button onClick={() => setShowReturnModal(false)} className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors">
                                <span className="material-icons text-[18px]">close</span>
                            </button>
                        </div>

                        <div className="mb-4">
                            <label className="text-sm font-semibold text-slate-700 block mb-2">
                                Reason for Return <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={returnReason}
                                onChange={(e) => setReturnReason(e.target.value)}
                                placeholder="Describe why this case needs re-verification..."
                                rows={4}
                                className="w-full p-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                            />
                        </div>

                        {/* Urgent Toggle */}
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl mb-6 border border-slate-100">
                            <div>
                                <div className="text-sm font-semibold text-slate-700">Mark as Urgent</div>
                                <div className="text-xs text-slate-500 mt-0.5">Prioritize in MLT verification queue</div>
                            </div>
                            <button
                                onClick={() => setIsUrgent(!isUrgent)}
                                className={`w-11 h-6 rounded-full relative transition-colors duration-200 ${isUrgent ? 'bg-primary' : 'bg-slate-200'}`}
                            >
                                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 shadow-sm transition-all duration-200 ${isUrgent ? 'left-6' : 'left-1'}`} />
                            </button>
                        </div>

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowReturnModal(false)}
                                className="px-5 py-2.5 text-sm font-semibold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReturn}
                                className="px-5 py-2.5 text-sm font-semibold border-none rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors shadow-sm shadow-red-600/20"
                            >
                                Return for Verification
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Digital Signature Modal ── */}
            {showSignModal && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity"
                    onClick={() => setShowSignModal(false)}
                >
                    <div
                        className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="text-center mb-6">
                            <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4 border border-blue-100">
                                <span className="material-icons text-[28px] text-primary">verified</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Confirm Authorization</h3>
                            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                                You are about to digitally authorize and release this report.
                            </p>
                        </div>

                        {/* Pathologist Info */}
                        <div className="p-4 bg-slate-50 rounded-xl mb-6 border border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                                    <span className="text-white text-sm font-bold">AP</span>
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-slate-800">Dr. Aritha Perera</div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">Pathologist • SLMC Reg: 12345</div>
                                </div>
                            </div>
                            <div className="mt-4 p-3 bg-white rounded-lg border border-slate-200">
                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Digital Signature</div>
                                <div className="text-lg text-primary italic font-serif opacity-80">Dr. Aritha Perera</div>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-3 text-center font-medium">
                                Authorized on: {new Date().toLocaleString()}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowSignModal(false)}
                                className="flex-1 py-2.5 text-sm font-semibold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmSign}
                                className="flex-[1.5] py-2.5 text-sm font-bold border-none rounded-lg bg-primary hover:bg-primary/90 text-white transition-colors shadow-sm shadow-primary/30 flex items-center justify-center gap-2"
                            >
                                <span className="material-icons text-[18px]">check_circle</span>
                                Confirm &amp; Authorize
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Top Bar ── */}
            <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <button
                        onClick={() => router.push('/clinical/worklist')}
                        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
                    >
                        <span className="material-icons text-[18px]">arrow_back</span>
                        Back
                    </button>
                    <div className="hidden sm:block w-px h-6 bg-slate-200" />
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Clinical Validation
                        </span>
                        <span className="px-2.5 py-1 bg-slate-100/80 rounded-md text-xs font-bold text-slate-600 font-mono border border-slate-200">
                            {sampleId}
                        </span>
                        <span className="text-base font-bold text-slate-800 ml-1">
                            John Doe
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1.5">
                        <span className="material-icons text-[16px] text-slate-400">person</span>
                        <span>45Y / Male</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="material-icons text-[16px] text-slate-400">business</span>
                        <span>Cardiology - 402B</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="material-icons text-[16px] text-slate-400">medical_services</span>
                        <span>Dr. A. Perera</span>
                    </div>
                    <span className="px-3 py-1 bg-red-100 text-red-700 text-[11px] font-bold rounded-md border border-red-200">
                        STAT Priority
                    </span>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 pb-12">

                {/* LEFT */}
                <div className="flex flex-col gap-6">

                    {/* Critical Alert Banner */}
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
                        <span className="material-icons text-red-500 mt-0.5">warning</span>
                        <div>
                            <span className="text-sm font-bold text-red-700">Critical Values Detected — </span>
                            <span className="text-sm font-medium text-red-600">WBC significantly elevated (14.2 × 10³/µL). Platelet count below normal range.</span>
                        </div>
                    </div>

                    {/* Lab Results Table */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                            <span className="text-sm font-bold text-slate-800">Lab Results: Full Blood Count</span>
                            <span className="text-[11px] text-slate-500 font-medium">Verified by: S. Rathnayake MLT</span>
                        </div>

                        <div className="overflow-x-auto flex-1">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-slate-50/50 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                        <th className="px-5 py-3 border-b border-slate-100">Parameter</th>
                                        <th className="px-4 py-3 border-b border-slate-100">Result</th>
                                        <th className="px-4 py-3 border-b border-slate-100">Unit</th>
                                        <th className="px-4 py-3 border-b border-slate-100">Flag</th>
                                        <th className="px-4 py-3 border-b border-slate-100">Reference Range</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {labResults.map((row) => (
                                        <tr key={row.parameter} className={`border-b border-slate-50 last:border-0 ${row.isAbnormal ? 'bg-red-50/30' : 'bg-white'}`}>
                                            <td className="px-5 py-3 text-[13px] text-slate-700 font-semibold">{row.parameter}</td>
                                            <td className={`px-4 py-3 text-[15px] font-bold ${row.isAbnormal ? 'text-red-600' : 'text-slate-800'}`}>{row.result}</td>
                                            <td className="px-4 py-3 text-xs text-slate-500">{row.unit}</td>
                                            <td className="px-4 py-3">
                                                {row.flag === '—' ? (
                                                    <span className="text-slate-400 text-sm">—</span>
                                                ) : (
                                                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-bold ${row.flag === 'H' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>
                                                        {row.flag}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-500">{row.referenceRange}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Parameter Trends Chart */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Parameter Trends</h3>
                                <p className="text-xs text-slate-500 mt-0.5">WBC &amp; Platelet over last 5 visits</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1.5">
                                    <span className="inline-block w-3 h-0.5 rounded bg-primary" />
                                    <span className="text-[11px] text-slate-500">WBC (10³/µL)</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="inline-block w-3 h-0.5 rounded bg-orange-400" />
                                    <span className="text-[11px] text-slate-500">Plt (×10)</span>
                                </div>
                            </div>
                        </div>
                        <div className="h-44">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trendData} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '6px', fontSize: '11px', color: '#ffffff' }} />
                                    <ReferenceLine y={11} stroke="#ef4444" strokeDasharray="4 4" />
                                    <Line type="monotone" dataKey="wbc" stroke="#1E6FD9" strokeWidth={2.5} dot={{ fill: '#1E6FD9', r: 4, stroke: '#ffffff', strokeWidth: 2 }} />
                                    <Line type="monotone" dataKey="plt" stroke="#f97316" strokeWidth={2.5} dot={{ fill: '#f97316', r: 4, stroke: '#ffffff', strokeWidth: 2 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Clinical Interpretation */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6">
                        <label className="text-sm font-bold text-slate-800 block mb-3">
                            Clinical Interpretation <span className="text-red-500">*</span>
                            <span className="text-xs font-normal text-slate-400 ml-2">Required before authorization</span>
                        </label>
                        <textarea
                            value={interpretation}
                            onChange={(e) => setInterpretation(e.target.value)}
                            placeholder="Enter your clinical interpretation of these results..."
                            rows={5}
                            className="w-full p-4 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none shadow-sm"
                        />
                        <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-4">
                            <span className="text-xs text-slate-400 font-medium w-full sm:w-auto text-right sm:text-left order-2 sm:order-1">
                                {interpretation.length} characters
                            </span>
                            <div className="flex items-center gap-3 w-full sm:w-auto order-1 sm:order-2">
                                <button
                                    onClick={() => setShowReturnModal(true)}
                                    className="flex-1 sm:flex-none h-11 px-5 text-sm font-bold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <span className="material-icons text-[18px]">keyboard_return</span>
                                    Return
                                </button>
                                <button
                                    onClick={handleAuthorize}
                                    className={`flex-[1.5] sm:flex-none h-11 px-6 text-sm font-bold border-none rounded-lg text-white transition-colors shadow-sm flex items-center justify-center gap-2 ${signed ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30' : 'bg-primary hover:bg-primary/90 shadow-primary/30'}`}
                                >
                                    <span className="material-icons text-[18px]">{signed ? 'check_circle' : 'verified'}</span>
                                    {signed ? 'Authorized' : 'Authorize & Release'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT */}
                <div className="flex flex-col gap-6">

                    {/* Pathologist Info */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-widest block mb-4 pb-3 border-b border-slate-100">
                            Authorizing Pathologist
                        </span>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                                <span className="text-white text-sm font-bold">AP</span>
                            </div>
                            <div>
                                <div className="text-sm font-bold text-slate-800">Dr. Aritha Perera</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">Consultant Pathologist</div>
                                <div className="text-[11px] text-slate-400 mt-0.5">SLMC Reg: 12345</div>
                            </div>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                                Digital Signature Preview
                            </div>
                            <div className="text-lg text-primary italic font-serif opacity-80">
                                Dr. Aritha Perera
                            </div>
                        </div>
                    </div>

                    {/* Previous Reports */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-widest block mb-4 pb-3 border-b border-slate-100">
                            Patient History
                        </span>
                        <div className="flex flex-col gap-1">
                            {[
                                { date: '20 Oct 2023', test: 'Full Blood Count', status: 'Authorized' },
                                { date: '15 Sep 2023', test: 'Full Blood Count', status: 'Authorized' },
                                { date: '02 Aug 2023', test: 'Lipid Profile', status: 'Authorized' },
                            ].map((report, i) => (
                                <div key={i} className={`flex items-center justify-between py-2 ${i < 2 ? 'border-b border-slate-50' : ''}`}>
                                    <div>
                                        <div className="text-xs font-semibold text-slate-700">{report.test}</div>
                                        <div className="text-[11px] text-slate-400 mt-0.5">{report.date}</div>
                                    </div>
                                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-md border border-emerald-100">
                                        {report.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Verification Notes */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-widest block mb-4 pb-3 border-b border-slate-100">
                            Verification Notes
                        </span>
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100">
                                <span className="text-blue-600 text-[10px] font-bold">SR</span>
                            </div>
                            <div className="pt-0.5">
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-bold text-slate-700">S. Rathnayake <span className="text-[10px] font-medium text-slate-400 ml-1">MLT</span></span>
                                    <span className="text-[10px] font-medium text-slate-400">10:41 AM</span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    "Sample was slightly hemolyzed. Microscopic review confirmed leukocyte aggregation."
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* QC Summary */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-widest block mb-4 pb-3 border-b border-slate-100">
                            QC Summary
                        </span>
                        <div className="flex flex-col gap-3">
                            {[
                                { label: 'Instrument', value: 'Sysmex XN-10S' },
                                { label: 'QC Run', value: 'Run #882 — PASSED' },
                                { label: 'Calibrated', value: '2h 14m ago' },
                                { label: 'Verified by', value: 'S. Rathnayake MLT' },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center justify-between">
                                    <span className="text-xs text-slate-400">{item.label}</span>
                                    <span className="text-xs font-semibold text-slate-700">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
