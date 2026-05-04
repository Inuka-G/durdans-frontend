'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getCollectionHistory } from '@/lib/api';
import { TUBE_COLOR_MAP } from '@/constants/sample-lifecycle';
import type { LabelItem } from '@/types/sample-lifecycle';

type LabelRow = LabelItem & {
    sampleUuid: string;
};

type CollectionHistoryApiItem = {
    id?: string;
    sampleId?: string;
    patientName?: string;
    pid?: string;
    testCodes?: string[];
    tubeType?: string;
    tubeTypes?: string[];
    status?: string;
    collectedAt?: string;
    printCount?: number;
};

function getTubeHexColor(tubeType: string) {
    const normalized = tubeType.replace(/\s/g, '_').toUpperCase();
    const colors: Record<string, string> = {
        EDTA_PURPLE: '#a855f7',
        EDTA_LAVENDER: '#d8b4fe',
        SST_GOLD: '#facc15',
        SST_RED: '#ef4444',
        CITRATE_BLUE: '#60a5fa',
        HEPARIN_GREEN: '#22c55e',
        URINE_YELLOW: '#fde047',
        OTHER: '#9ca3af',
    };

    return colors[normalized] ?? colors.OTHER;
}

export default function LabelReprintPage() {
    const searchParams = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(() => searchParams.get('sampleId') ?? '');
    const [labels, setLabels] = useState<LabelRow[]>([]);
    const [loadingSampleId, setLoadingSampleId] = useState<string | null>(null);

    useEffect(() => {
        const loadLabels = async () => {
            try {
                const data = await getCollectionHistory(0, 100);
                const historyItems = (data?.content ?? data ?? []) as CollectionHistoryApiItem[];
                const rows: LabelRow[] = historyItems
                    .filter((item) => item?.status === 'COLLECTED')
                    .map((item) => {
                        const tubeTypeCode = item?.tubeType ?? item?.tubeTypes?.[0] ?? 'OTHER';
                        return {
                            id: String(item?.id ?? item?.sampleId ?? ''),
                            sampleUuid: String(item?.id ?? ''),
                            sampleId: item?.sampleId ?? '-',
                            patientName: item?.patientName ?? '-',
                            pid: item?.pid ?? '-',
                            testCodes: Array.isArray(item?.testCodes) ? item.testCodes : [],
                            tubeType: String(tubeTypeCode).replace(/_/g, ' '),
                            tubeColor: TUBE_COLOR_MAP[String(tubeTypeCode)] ?? TUBE_COLOR_MAP.OTHER,
                            collectedAt: item?.collectedAt
                                ? new Date(item.collectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : '-',
                            printCount: Number(item?.printCount ?? 0),
                        };
                    });
                setLabels(rows);
            } catch (error) {
                console.error('Failed to load label list:', error);
                alert('Failed to load labels. Please try again.');
                setLabels([]);
            }
        };

        loadLabels();
    }, []);

    const filtered = useMemo(() => labels.filter((l) => {
        const q = searchQuery.toLowerCase();
        return !q || l.sampleId.toLowerCase().includes(q) || l.patientName.toLowerCase().includes(q) || l.pid.toLowerCase().includes(q);
    }), [labels, searchQuery]);

    const getBarcodeBars = (sampleId: string, count = 24) => (
        Array.from({ length: count }, (_, i) => {
            const code = sampleId.charCodeAt(i % Math.max(sampleId.length, 1)) || 1;
            return code % 3 === 0 ? 3 : code % 2 === 0 ? 2 : 1;
        })
    );

    const handlePrint = (label: LabelRow) => {
        try {
            setLoadingSampleId(label.sampleUuid);
            const printWindow = window.open('', '_blank', 'width=420,height=320');
            if (!printWindow) {
                throw new Error('Print window was blocked');
            }

            const barcodeBars = getBarcodeBars(label.sampleId, 32)
                .map((width) => `<span style="display:inline-block;width:${width}px;height:42px;background:#111827;margin-right:1px"></span>`)
                .join('');
            const tubeHexColor = getTubeHexColor(label.tubeType);

            printWindow.document.write(`
                <!doctype html>
                <html>
                    <head>
                        <title>${label.sampleId} Label</title>
                        <style>
                            @page { size: 80mm 45mm; margin: 0; }
                            * { box-sizing: border-box; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                            html, body {
                                width: 80mm;
                                height: 45mm;
                                margin: 0;
                                padding: 0;
                                overflow: hidden;
                                font-family: Arial, sans-serif;
                                color: #0f172a;
                                background: #ffffff;
                            }
                            .label {
                                width: 76mm;
                                height: 41mm;
                                margin: 2mm;
                                border: 1px solid #cbd5e1;
                                padding: 8px;
                                overflow: hidden;
                            }
                            .top { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
                            .sample { font-size: 15px; font-weight: 700; }
                            .patient { font-size: 11px; margin-top: 4px; color: #475569; }
                            .tube { display: flex; align-items: center; justify-content: flex-end; gap: 5px; font-size: 10px; color: #64748b; text-align: right; }
                            .tube-dot { width: 10px; height: 10px; border-radius: 999px; background: ${tubeHexColor}; border: 1px solid #ffffff; box-shadow: 0 0 0 1px #cbd5e1; }
                            .side-strip { width: 4mm; height: 24mm; border-radius: 999px; background: ${tubeHexColor}; flex: 0 0 auto; }
                            .body-row { display: flex; gap: 8px; align-items: center; margin-top: 8px; }
                            .content { flex: 1; min-width: 0; }
                            .tests { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px; max-height: 18px; overflow: hidden; }
                            .test { font-size: 9px; border: 1px solid #cbd5e1; border-radius: 4px; padding: 2px 4px; }
                            .barcode { white-space: nowrap; line-height: 0; overflow: hidden; }
                            .barcode-text { font-size: 9px; text-align: center; margin-top: 3px; letter-spacing: 1px; }
                        </style>
                    </head>
                    <body>
                        <div class="label">
                            <div class="top">
                                <div>
                                    <div class="sample">${label.sampleId}</div>
                                    <div class="patient">${label.patientName} • ${label.pid}</div>
                                </div>
                                <div class="tube"><span class="tube-dot"></span>${label.tubeType}</div>
                            </div>
                            <div class="body-row">
                                <div class="side-strip"></div>
                                <div class="content">
                                    <div class="tests">
                                        ${label.testCodes.map((code) => `<span class="test">${code}</span>`).join('')}
                                    </div>
                                    <div class="barcode">${barcodeBars}</div>
                                    <div class="barcode-text">${label.sampleId}</div>
                                </div>
                            </div>
                        </div>
                        <script>
                            window.onload = () => {
                                window.focus();
                                window.print();
                                window.close();
                            };
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();

            setLabels((current) => current.map((item) =>
                item.sampleUuid === label.sampleUuid
                    ? { ...item, printCount: item.printCount + 1 }
                    : item
            ));
        } catch (error) {
            console.error('Failed to print label:', error);
        } finally {
            setLoadingSampleId(null);
        }
    };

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
                    <input type="text" placeholder="Search by Sample ID, Patient ID, or Pateint Name" className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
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
                                    {getBarcodeBars(label.sampleId, 20).map((width, i) => (
                                        <div key={i} className={`bg-slate-800 rounded-[0.5px]`} style={{ width, height: 28 }} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="text-xs text-slate-400">
                                <span>Collected: {label.collectedAt}</span>
                                <span className="ml-3">Printed: {label.printCount}×</span>
                            </div>
                            <button disabled={loadingSampleId === label.sampleUuid} onClick={() => handlePrint(label)} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                                <span className="material-icons text-sm">{loadingSampleId === label.sampleUuid ? 'hourglass_top' : 'print'}</span>
                                {loadingSampleId === label.sampleUuid ? 'Printing...' : 'Reprint Label'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
