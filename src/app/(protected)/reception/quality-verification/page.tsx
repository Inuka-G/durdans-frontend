'use client';

import { useState } from 'react';
import Link from 'next/link';

/* ── Mock sample loaded for verification ── */
const SAMPLE = {
    orderId: '2OR-77291834-3',
    sampleId: '77291034',
    status: 'IN PROCESSING',
    patient: {
        initials: 'SR',
        name: 'Mrs. Sandhya Rajakaruna',
        gender: 'Female',
        age: 64,
        mrn: '882-0034',
        location: 'General Ward 03',
        bed: 'Bed 12-A',
        clinician: 'Dr. B. Wickramasinghe',
        department: 'Internal Medicine Dept.',
    },
    specimen: {
        testType: 'Full Blood Count (FBC) + ESR',
        containerType: 'EDTA K3 (Purple Top)',
        containerColor: 'bg-purple-500',
        collectionTime: 'Today, 09:45 AM',
    },
};

const CHECKLIST = [
    {
        id: 'barcode',
        label: 'Barcode Integrity',
        description: 'Label is unscratched, properly aligned, and readable by scanner.',
        icon: 'qr_code_scanner',
        optional: false,
    },
    {
        id: 'container',
        label: 'Correct Container',
        description: `Verified against test requirements (Lavender ${SAMPLE.specimen.containerType.split('(')[0].trim()}).`,
        icon: 'science',
        optional: false,
    },
    {
        id: 'volume',
        label: 'Volume Sufficiency',
        description: 'Actual: 3.5ml  |  Required: Min 2.0ml',
        icon: 'water_drop',
        optional: true,
    },
    {
        id: 'condition',
        label: 'Sample Condition',
        description: 'Visual check: No Hemolysis, No Clots, No Lipemia observed.',
        icon: 'visibility',
        optional: false,
    },
    {
        id: 'window',
        label: 'Collection Window',
        description: 'Received within established stability timeframe (60 min max).',
        icon: 'schedule',
        optional: false,
    },
];

export default function QualityVerificationPage() {
    const [checks, setChecks] = useState<Record<string, boolean>>({ window: true });
    const [notes, setNotes] = useState('');

    const handleCheck = (id: string) =>
        setChecks((prev) => ({ ...prev, [id]: !prev[id] }));

    const requiredChecks = CHECKLIST.filter((c) => !c.optional);
    const allRequiredPassed = requiredChecks.every((c) => checks[c.id]);
    const progress = Object.values(checks).filter(Boolean).length;

    const handleAccept = () => {
        if (!allRequiredPassed) {
            alert('Please complete all required verification checks before accepting.');
            return;
        }
        alert(`Sample ${SAMPLE.sampleId} accepted and queued for analysis.`);
    };

    const handleReject = () => {
        alert(`Sample ${SAMPLE.sampleId} rejected — returning to worklist.`);
    };

    return (
        <div className="max-w-6xl mx-auto">
            {/* ── Top Bar ── */}
            <div className="flex items-center justify-between mb-5">
                <Link
                    href="/reception/accessioning"
                    className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary transition-colors"
                >
                    <span className="material-icons text-base">chevron_left</span>
                    Previous Sample
                </Link>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm font-semibold text-emerald-600">
                        Scanner Online &amp; Ready
                    </span>
                </div>
            </div>

            {/* ── Scanner Search Bar ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-6">
                <div className="flex items-center gap-3 px-5 py-3.5">
                    <span className="material-icons text-xl text-slate-300">qr_code_scanner</span>
                    <input
                        type="text"
                        placeholder="Scan Sample Barcode or Search ID..."
                        className="flex-1 text-sm text-slate-700 placeholder-slate-400 bg-transparent focus:outline-none"
                    />
                </div>
            </div>

            {/* ── Two-Column Layout ── */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* ── LEFT: Sample Information (2/5) ── */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                        {/* Status */}
                        <div className="flex items-center gap-2 mb-1">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                                {SAMPLE.status}
                            </span>
                        </div>
                        <p className="text-[11px] text-primary font-medium mb-0.5">{SAMPLE.orderId}</p>
                        <h2 className="text-xl font-bold text-slate-800 mb-5">
                            Sample ID: {SAMPLE.sampleId}
                        </h2>

                        {/* Patient Info */}
                        <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">
                            Patient Information
                        </p>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                {SAMPLE.patient.initials}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-[15px]">{SAMPLE.patient.name}</p>
                                <p className="text-xs text-slate-400">
                                    {SAMPLE.patient.gender}, {SAMPLE.patient.age} Years • MRN: {SAMPLE.patient.mrn}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-5">
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location</p>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                                    <span className="text-sm font-medium text-slate-700">{SAMPLE.patient.location}</span>
                                </div>
                                <p className="text-xs text-slate-400 ml-3.5">{SAMPLE.patient.bed}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Clinician</p>
                                <p className="text-sm font-medium text-slate-700">{SAMPLE.patient.clinician}</p>
                                <p className="text-xs text-slate-400">{SAMPLE.patient.department}</p>
                            </div>
                        </div>

                        {/* Sample Specimen */}
                        <div className="border-t border-slate-100 pt-4">
                            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">
                                Sample Specimen
                            </p>
                            <div className="flex items-start gap-3">
                                <div className={`w-2.5 h-10 rounded-full ${SAMPLE.specimen.containerColor} mt-1`} />
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Test Type</p>
                                    <p className="text-sm font-bold text-slate-800 mb-2">{SAMPLE.specimen.testType}</p>
                                    <div className="flex gap-6">
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Container Type</p>
                                            <p className="text-xs text-slate-600">{SAMPLE.specimen.containerType}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Collection Time</p>
                                            <p className="text-xs text-slate-600">{SAMPLE.specimen.collectionTime}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── RIGHT: Pre-Analytical Verification (3/5) ── */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60">
                        {/* Header */}
                        <div className="px-6 pt-6 pb-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800">Pre-Analytical Verification</h3>
                                    <p className="text-xs text-slate-400 mt-0.5">Verify all physical parameters before queuing</p>
                                </div>
                                <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span className="text-xs font-bold text-emerald-600">22m Elapsed</span>
                                </div>
                            </div>
                        </div>

                        {/* Checklist */}
                        <div className="divide-y divide-slate-100">
                            {CHECKLIST.map((item) => {
                                const checked = !!checks[item.id];
                                return (
                                    <label
                                        key={item.id}
                                        className={`flex items-center gap-4 px-6 py-4 cursor-pointer transition-colors ${checked
                                                ? 'bg-emerald-50/60'
                                                : 'hover:bg-slate-50/50'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => handleCheck(item.id)}
                                            className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-200 flex-shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className={`text-sm font-semibold ${checked ? 'text-emerald-700' : 'text-slate-700'}`}>
                                                    {item.label}
                                                </p>
                                                {item.optional && (
                                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                                        Optional
                                                    </span>
                                                )}
                                            </div>
                                            <p className={`text-xs mt-0.5 ${checked ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                {item.description}
                                            </p>
                                        </div>
                                        {checked && (
                                            <span className="material-icons text-emerald-500 text-lg flex-shrink-0">check</span>
                                        )}
                                    </label>
                                );
                            })}
                        </div>

                        {/* Notes */}
                        <div className="px-6 py-4 border-t border-slate-100">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                                Observations / Notes (Optional)
                            </p>
                            <textarea
                                rows={3}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter any visible abnormalities or technical notes..."
                                className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                            />
                        </div>

                        {/* Progress & Actions */}
                        <div className="px-6 py-4 border-t border-slate-100">
                            {/* Progress bar */}
                            <div className="flex items-center gap-3 mb-4">
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${allRequiredPassed ? 'bg-emerald-500' : 'bg-primary'
                                            }`}
                                        style={{ width: `${(progress / CHECKLIST.length) * 100}%` }}
                                    />
                                </div>
                                <span className="text-xs font-bold text-slate-400">{progress}/{CHECKLIST.length} checked</span>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={handleReject}
                                    className="flex items-center gap-1.5 px-5 py-2.5 border border-red-200 text-red-600 text-sm font-bold rounded-xl hover:bg-red-50 transition-colors"
                                >
                                    <span className="material-icons text-sm">cancel</span>
                                    Reject Sample
                                </button>
                                <button
                                    onClick={handleAccept}
                                    disabled={!allRequiredPassed}
                                    className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
                                >
                                    <span className="material-icons text-sm">verified</span>
                                    Accept &amp; Queue for Analysis
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
