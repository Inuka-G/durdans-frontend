'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';

/* ──────── Mock Data ──────── */
const SAMPLE = {
    sampleId: 'SAPP-2025-9912',
    patient: {
        initials: 'KJ',
        name: 'Kamala Jayasinghe',
        age: 54,
        gender: 'Female',
        pid: 'DH-982384',
        wardRoom: 'ICU — Bed 04',
        collection: '08:45 AM',
        validated: 'Oct 24, 2023 | 09:12 AM',
    },
    tests: ['COMPLETE BLOOD COUNT', 'SERUM ELECTROLYTES'],
    isUrgent: true,
    urgentNote: 'Note: Stat request from ICU. Requires immediate validation.',
};

interface ResultParam {
    id: string;
    name: string;
    result: string;
    unit: string;
    refLow: string;
    refHigh: string;
    flag: 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL_HIGH' | 'CRITICAL_LOW';
    group: string;
}

const INITIAL_RESULTS: ResultParam[] = [
    { id: 'wbc', name: 'WBC (White Blood Cells)', result: '7.2', unit: '10³/µL', refLow: '4', refHigh: '10', flag: 'NORMAL', group: 'COMPLETE BLOOD COUNT' },
    { id: 'rbc', name: 'RBC (Red Blood Cells)', result: '3.9', unit: '10⁶/µL', refLow: '4.5', refHigh: '5.5', flag: 'LOW', group: 'COMPLETE BLOOD COUNT' },
    { id: 'hgb', name: 'Hemoglobin', result: '11.2', unit: 'g/dL', refLow: '12', refHigh: '17', flag: 'LOW', group: 'COMPLETE BLOOD COUNT' },
    { id: 'hct', name: 'Hematocrit (HCT)', result: '34.5', unit: '%', refLow: '36', refHigh: '50', flag: 'LOW', group: 'COMPLETE BLOOD COUNT' },
    { id: 'plt', name: 'Platelets', result: '185', unit: '10³/µL', refLow: '150', refHigh: '400', flag: 'NORMAL', group: 'COMPLETE BLOOD COUNT' },
    { id: 'sodium', name: 'Sodium (Na+)', result: '138', unit: 'mmol/L', refLow: '135', refHigh: '145', flag: 'NORMAL', group: 'SERUM ELECTROLYTES' },
    { id: 'potassium', name: 'Potassium (K+)', result: '6.8', unit: 'mmol/L', refLow: '3.5', refHigh: '5.1', flag: 'CRITICAL_HIGH', group: 'SERUM ELECTROLYTES' },
    { id: 'chloride', name: 'Chloride (Cl-)', result: '102', unit: 'mmol/L', refLow: '96', refHigh: '106', flag: 'NORMAL', group: 'SERUM ELECTROLYTES' },
    { id: 'bicarb', name: 'Bicarbonate (HCO3-)', result: '22', unit: 'mmol/L', refLow: '22', refHigh: '28', flag: 'NORMAL', group: 'SERUM ELECTROLYTES' },
];

const FLAG_STYLES: Record<string, string> = {
    NORMAL: 'bg-slate-100 text-slate-600',
    LOW: 'bg-amber-100 text-amber-700',
    HIGH: 'bg-amber-100 text-amber-700',
    CRITICAL_HIGH: 'bg-red-600 text-white',
    CRITICAL_LOW: 'bg-red-600 text-white',
};

const FLAG_LABELS: Record<string, string> = {
    NORMAL: 'NORMAL',
    LOW: 'LOW',
    HIGH: 'HIGH',
    CRITICAL_HIGH: 'CRITICAL HIGH',
    CRITICAL_LOW: 'CRITICAL LOW',
};

export default function ResultEntryPage() {
    const [results, setResults] = useState(INITIAL_RESULTS);

    const handleResultChange = useCallback((id: string, value: string) => {
        setResults((prev) => prev.map((r) => (r.id === id ? { ...r, result: value } : r)));
    }, []);

    const hasCritical = results.some((r) => r.flag.startsWith('CRITICAL'));
    const groups = SAMPLE.tests;

    const handleSaveDraft = () => alert('Draft saved successfully.');
    const handleImport = () => alert('Importing results from instrument...');
    const handleSubmit = () => alert(`Results submitted for verification — ${SAMPLE.sampleId}`);

    return (
        <div className="flex gap-0 min-h-[calc(100vh-64px)] -m-8">
            {/* ──────── LEFT: Patient Sidebar ──────── */}
            <div className="w-[220px] flex-shrink-0 bg-white border-r border-slate-200/80 flex flex-col">
                <div className="p-4 flex-1">
                    {/* Back */}
                    <Link
                        href="/mlt/worklist"
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-primary transition-colors mb-4"
                    >
                        <span className="material-icons text-sm">chevron_left</span>
                        Back to Worklist
                    </Link>

                    {/* Urgent Alert */}
                    {SAMPLE.isUrgent && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 mb-5">
                            <div className="flex items-start gap-2">
                                <span className="material-icons text-amber-600 text-base mt-0.5">warning</span>
                                <p className="text-[11px] text-amber-700 font-semibold leading-snug">{SAMPLE.urgentNote}</p>
                            </div>
                        </div>
                    )}

                    {/* Patient Info Header */}
                    <div className="bg-primary rounded-xl px-3 py-2 mb-4">
                        <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider">Patient Information</p>
                    </div>

                    <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                            {SAMPLE.patient.initials}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-800">{SAMPLE.patient.name}</p>
                            <p className="text-[11px] text-slate-400">{SAMPLE.patient.age}Y • {SAMPLE.patient.gender}</p>
                        </div>
                    </div>

                    <div className="space-y-3.5 text-[11px]">
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Patient ID</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{SAMPLE.patient.pid}</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Ward/Room</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{SAMPLE.patient.wardRoom}</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Collection</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{SAMPLE.patient.collection}</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Validated</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{SAMPLE.patient.validated}</p>
                        </div>
                    </div>

                    {/* Sample Details */}
                    <div className="mt-5">
                        <div className="bg-primary rounded-xl px-3 py-2 mb-3">
                            <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider">Sample Details</p>
                        </div>
                        <div className="space-y-1.5 text-[11px] mb-3">
                            <div>
                                <p className="font-bold text-slate-400 uppercase tracking-wider">Sample ID</p>
                                <p className="font-semibold text-primary mt-0.5">{SAMPLE.sampleId}</p>
                            </div>
                        </div>
                        <div className="space-y-1">
                            {SAMPLE.tests.map((t) => (
                                <p key={t} className="text-[11px] font-bold text-primary cursor-pointer hover:underline">{t}</p>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ──────── RIGHT: Result Entry Form ──────── */}
            <div className="flex-1 min-w-0 bg-slate-50/50 p-6 overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold text-slate-800">Result Entry Form</h1>
                            {hasCritical && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    ACTIVE CASE
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-slate-400 mt-0.5">
                            Sample: {SAMPLE.sampleId} • {SAMPLE.patient.name}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleImport} className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-white transition-colors">
                            <span className="material-icons text-base">download</span>
                            Import from Instrument
                        </button>
                        <button onClick={handleSaveDraft} className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-white transition-colors">
                            <span className="material-icons text-base">save</span>
                            Save Draft
                        </button>
                    </div>
                </div>

                {/* Result Groups */}
                {groups.map((group) => {
                    const groupResults = results.filter((r) => r.group === group);
                    const groupHasCritical = groupResults.some((r) => r.flag.startsWith('CRITICAL'));

                    return (
                        <div key={group} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-5">
                            {/* Group Header */}
                            <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-100">
                                <h3 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider">{group}</h3>
                                {groupHasCritical && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600">
                                        <span className="material-icons text-sm">warning</span>
                                        CRITICAL ALERT
                                    </span>
                                )}
                            </div>

                            {/* Column Headers */}
                            <div className="grid grid-cols-[1fr_120px_80px_120px_100px] px-6 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 bg-slate-50/40">
                                <span>Parameter</span>
                                <span className="text-center">Result</span>
                                <span className="text-center">Unit</span>
                                <span className="text-center">Reference Range</span>
                                <span className="text-right">Flag</span>
                            </div>

                            {/* Rows */}
                            {groupResults.map((r) => {
                                const isCritical = r.flag.startsWith('CRITICAL');
                                const isAbnormal = r.flag !== 'NORMAL';
                                return (
                                    <div
                                        key={r.id}
                                        className={`grid grid-cols-[1fr_120px_80px_120px_100px] items-center px-6 py-3.5 border-b border-slate-50 last:border-0 transition-colors ${isCritical ? 'bg-red-50/40' : 'hover:bg-slate-50/50'
                                            }`}
                                    >
                                        <span className="text-sm font-semibold text-slate-700">{r.name}</span>
                                        <div className="flex justify-center">
                                            <input
                                                type="text"
                                                value={r.result}
                                                onChange={(e) => handleResultChange(r.id, e.target.value)}
                                                className={`w-20 px-3 py-1.5 text-sm font-bold text-center border rounded-lg focus:outline-none focus:ring-2 transition-all ${isCritical
                                                        ? 'border-red-300 bg-red-50 text-red-700 focus:ring-red-200'
                                                        : isAbnormal
                                                            ? 'border-amber-200 bg-amber-50/50 text-amber-700 focus:ring-amber-200'
                                                            : 'border-slate-200 bg-white text-slate-800 focus:ring-primary/20'
                                                    }`}
                                            />
                                        </div>
                                        <span className="text-xs text-slate-400 text-center">{r.unit}</span>
                                        <span className={`text-xs text-center ${isAbnormal ? 'text-primary font-semibold' : 'text-slate-400'}`}>
                                            {r.refLow} — {r.refHigh}
                                        </span>
                                        <div className="flex justify-end">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide ${FLAG_STYLES[r.flag]}`}>
                                                {FLAG_LABELS[r.flag]}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}

                {/* Submit */}
                <div className="flex justify-end gap-3 mt-2">
                    <button
                        onClick={handleSubmit}
                        className="flex items-center gap-1.5 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors shadow-sm"
                    >
                        <span className="material-icons text-sm">send</span>
                        Submit for Verification
                    </button>
                </div>
            </div>
        </div>
    );
}
