'use client';

import { useState } from 'react';
import Link from 'next/link';

const CHECKLIST = [
    { id: 'c1', label: 'Sample label matches requisition form', icon: 'badge' },
    { id: 'c2', label: 'Patient ID verified', icon: 'person' },
    { id: 'c3', label: 'Correct tube type for test', icon: 'science' },
    { id: 'c4', label: 'Adequate sample volume', icon: 'water_drop' },
    { id: 'c5', label: 'No signs of hemolysis', icon: 'visibility' },
    { id: 'c6', label: 'Sample within stability period', icon: 'schedule' },
    { id: 'c7', label: 'Temperature requirements met', icon: 'thermostat' },
];

const SAMPLE = {
    sampleId: 'S-90233',
    patient: { name: 'Nimal Perera', pid: 'DH-40102', age: 64, gender: 'F' },
    testType: 'Full Blood Count (FBC) + ESR',
    testCodes: ['FBC', 'ESR'],
    priority: 'NORMAL',
    tubeTypes: ['EDTA_PURPLE'],
};

export default function QualityVerificationPage() {
    const [checks, setChecks] = useState<Record<string, boolean>>({});

    const handleCheck = (id: string, val: boolean) => setChecks((prev) => ({ ...prev, [id]: val }));
    const allPassed = CHECKLIST.every((c) => checks[c.id]);
    const progress = Object.values(checks).filter(Boolean).length;

    const handleAccept = () => {
        if (!allPassed) { alert('Please complete all verification checks before accepting.'); return; }
        alert(`Sample ${SAMPLE.sampleId} accepted and queued for analysis.`);
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-6">
                <Link href="/reception/accessioning" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary transition-colors mb-2">
                    <span className="material-icons text-base">chevron_left</span>Back to Worklist
                </Link>
                <h1 className="text-2xl font-bold text-slate-800">Quality Verification</h1>
                <p className="text-sm text-slate-500 mt-1">Perform quality checks before sample acceptance.</p>
            </div>

            {/* Sample Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5 mb-6">
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <p className="text-lg font-bold text-primary">{SAMPLE.sampleId}</p>
                        <p className="text-sm text-slate-500">{SAMPLE.patient.name} • {SAMPLE.patient.pid}</p>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-700">{SAMPLE.priority}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-slate-400">Test:</span> <span className="font-medium text-slate-700 ml-1">{SAMPLE.testType}</span></div>
                    <div><span className="text-slate-400">Codes:</span> <span className="ml-1">{SAMPLE.testCodes.join(', ')}</span></div>
                    <div><span className="text-slate-400">Age/Gender:</span> <span className="ml-1">{SAMPLE.patient.age}Y {SAMPLE.patient.gender}</span></div>
                    <div><span className="text-slate-400">Tube:</span> <span className="ml-1">{SAMPLE.tubeTypes.join(', ').replace(/_/g, ' ')}</span></div>
                </div>
            </div>

            {/* Progress */}
            <div className="mb-4 flex items-center gap-3">
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${allPassed ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${(progress / CHECKLIST.length) * 100}%` }} />
                </div>
                <span className="text-sm font-bold text-slate-500">{progress}/{CHECKLIST.length}</span>
            </div>

            {/* Checklist */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 divide-y divide-slate-100 mb-6">
                {CHECKLIST.map((item) => (
                    <label key={item.id} className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-slate-50/50 transition-colors">
                        <input type="checkbox" checked={!!checks[item.id]} onChange={(e) => handleCheck(item.id, e.target.checked)} className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary/20" />
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${checks[item.id] ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                            <span className={`material-icons text-lg ${checks[item.id] ? 'text-emerald-600' : 'text-slate-400'}`}>{item.icon}</span>
                        </div>
                        <span className={`text-sm font-medium ${checks[item.id] ? 'text-emerald-700 line-through' : 'text-slate-700'}`}>{item.label}</span>
                        {checks[item.id] && <span className="material-icons text-emerald-500 ml-auto text-lg">check_circle</span>}
                    </label>
                ))}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
                <button onClick={() => alert('Rejected — redirecting to worklist')} className="px-4 py-2.5 border border-red-200 text-red-600 text-sm font-bold rounded-xl hover:bg-red-50 transition-colors">
                    <span className="material-icons text-sm mr-1 align-middle">cancel</span>Reject Sample
                </button>
                <button onClick={handleAccept} disabled={!allPassed} className="px-4 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    <span className="material-icons text-sm mr-1 align-middle">verified</span>Accept & Queue
                </button>
            </div>
        </div>
    );
}
