'use client';

import { MOCK_INSTRUMENTS, INSTRUMENT_STATUS_CONFIG, QC_STATUS_CONFIG } from '@/constants/sample-lifecycle';

export default function InstrumentsPage() {
    const online = MOCK_INSTRUMENTS.filter(i => i.status === 'online').length;
    const offline = MOCK_INSTRUMENTS.filter(i => i.status === 'offline').length;

    return (
        <div>
            <div className="mb-6">
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Laboratory › Equipment</p>
                <h1 className="text-2xl font-bold text-slate-800 mt-0.5">Instruments</h1>
            </div>

            {/* Summary */}
            <div className="flex gap-4 mb-6">
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm font-semibold text-emerald-700">{online} Online</span>
                </div>
                {offline > 0 && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-sm font-semibold text-red-700">{offline} Offline</span>
                    </div>
                )}
            </div>

            {/* Instrument Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {MOCK_INSTRUMENTS.map((inst) => {
                    const statusCfg = INSTRUMENT_STATUS_CONFIG[inst.status];
                    const qcCfg = QC_STATUS_CONFIG[inst.qcStatus as keyof typeof QC_STATUS_CONFIG];
                    return (
                        <div key={inst.id} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                                        <span className="material-icons text-xl text-slate-500">biotech</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">{inst.name}</p>
                                        <p className="text-xs text-slate-400">{inst.type}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${statusCfg.dot} ${inst.status === 'online' ? 'animate-pulse' : ''}`} />
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${statusCfg.badge}`}>{statusCfg.label}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                                <div><span className="text-slate-400">Model:</span> <span className="font-medium text-slate-700 ml-1">{inst.model}</span></div>
                                <div><span className="text-slate-400">Serial:</span> <span className="font-medium text-slate-700 ml-1">{inst.serial}</span></div>
                                <div><span className="text-slate-400">Location:</span> <span className="font-medium text-slate-700 ml-1">{inst.location}</span></div>
                                <div><span className="text-slate-400">Last Sync:</span> <span className="font-medium text-slate-700 ml-1">{inst.lastSync}</span></div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                <div className="flex items-center gap-3">
                                    <div className="text-center">
                                        <p className="text-lg font-bold text-slate-800">{inst.testsToday}</p>
                                        <p className="text-[10px] text-slate-400">Tests Today</p>
                                    </div>
                                    <div className="w-px h-8 bg-slate-200" />
                                    <div>
                                        <p className="text-[10px] text-slate-400 mb-0.5">QC Status</p>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold ${qcCfg?.className || 'bg-slate-100 text-slate-600'}`}>{qcCfg?.label || inst.qcStatus}</span>
                                    </div>
                                </div>
                                <button onClick={() => alert(`Syncing ${inst.name}...`)} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50 transition-colors">
                                    <span className="material-icons text-sm">sync</span>Sync
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
