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

const chartDataMap: Record<string, { data: { date: string; value: number }[]; refLow: number; refHigh: number; unit: string }> = {
    WBC: {
        data: [
            { date: 'Jul', value: 8.2 },
            { date: 'Aug', value: 9.0 },
            { date: 'Sep 15', value: 9.4 },
            { date: 'Oct 20', value: 11.8 },
            { date: 'Today', value: 14.2 },
        ],
        refLow: 4.0,
        refHigh: 11.0,
        unit: '10³/µL',
    },
    Hb: {
        data: [
            { date: 'Jul', value: 14.8 },
            { date: 'Aug', value: 14.5 },
            { date: 'Sep 15', value: 14.2 },
            { date: 'Oct 20', value: 14.0 },
            { date: 'Today', value: 13.8 },
        ],
        refLow: 13.5,
        refHigh: 17.5,
        unit: 'g/dL',
    },
    Plt: {
        data: [
            { date: 'Jul', value: 230 },
            { date: 'Aug', value: 210 },
            { date: 'Sep 15', value: 210 },
            { date: 'Oct 20', value: 145 },
            { date: 'Today', value: 128 },
        ],
        refLow: 150,
        refHigh: 450,
        unit: '10³/µL',
    },
};

export default function ReviewCasePage({ params }: { params: { sampleId: string } }) {
    const router = useRouter();
    const sampleId = params.sampleId;
    const [showChart, setShowChart] = useState(false);
    const [selectedParam, setSelectedParam] = useState('WBC');

    const handleApprove = () => {
        alert(`Sample ${sampleId} approved successfully.`);
        router.push('/verification/pending');
    };

    const handleReturn = () => {
        alert(`Sample ${sampleId} returned for verification.`);
        router.push('/verification/pending');
    };

    const openChart = (param: string) => {
        setSelectedParam(param);
        setShowChart(true);
    };

    const chartInfo = chartDataMap[selectedParam];
    const currentVal = chartInfo?.data[chartInfo.data.length - 1]?.value;
    const isOutOfRange = currentVal !== undefined && (currentVal > chartInfo.refHigh || currentVal < chartInfo.refLow);

    return (
        <div className="flex flex-col h-full space-y-6">

            {/* ── Chart Modal ── */}
            {showChart && chartInfo && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setShowChart(false)}
                >
                    <div
                        className="bg-white rounded-2xl p-6 w-full max-w-xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h3 className="text-base font-bold text-slate-800">
                                    {selectedParam} — Historical Trend
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">
                                    James D. Wickramasinghe • Last 5 readings
                                </p>
                            </div>
                            <button
                                onClick={() => setShowChart(false)}
                                className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-500 transition-colors"
                            >
                                <span className="material-icons text-[18px]">close</span>
                            </button>
                        </div>

                        {/* Parameter Tabs */}
                        <div className="flex items-center gap-2 mb-5">
                            {Object.keys(chartDataMap).map((param) => (
                                <button
                                    key={param}
                                    onClick={() => setSelectedParam(param)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                                        selectedParam === param
                                            ? 'bg-primary text-white border-primary'
                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                    }`}
                                >
                                    {param}
                                </button>
                            ))}
                        </div>

                        {/* Chart */}
                        <div className="h-56 mb-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartInfo.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        axisLine={{ stroke: '#e2e8f0' }}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            color: '#ffffff',
                                        }}
                                        formatter={(value) => [`${value} ${chartInfo.unit}`, selectedParam]}
                                    />
                                    <ReferenceLine
                                        y={chartInfo.refHigh}
                                        stroke="#ef4444"
                                        strokeDasharray="4 4"
                                        label={{ value: `High: ${chartInfo.refHigh}`, fill: '#ef4444', fontSize: 10, position: 'right' }}
                                    />
                                    <ReferenceLine
                                        y={chartInfo.refLow}
                                        stroke="#f59e0b"
                                        strokeDasharray="4 4"
                                        label={{ value: `Low: ${chartInfo.refLow}`, fill: '#f59e0b', fontSize: 10, position: 'right' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#1E6FD9"
                                        strokeWidth={2.5}
                                        dot={{ fill: '#1E6FD9', r: 5, strokeWidth: 2, stroke: '#ffffff' }}
                                        activeDot={{ r: 7, fill: '#1E6FD9' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Reference Range Info */}
                        <div className="flex items-center gap-6 p-3 bg-slate-50 rounded-lg">
                            <div>
                                <span className="text-[11px] text-slate-400">Reference Range</span>
                                <span className="text-xs font-semibold text-slate-700 ml-2">
                                    {chartInfo.refLow} – {chartInfo.refHigh} {chartInfo.unit}
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] text-slate-400">Current Value</span>
                                <span className={`text-xs font-bold ml-2 ${isOutOfRange ? 'text-red-600' : 'text-emerald-600'}`}>
                                    {currentVal} {chartInfo.unit}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Top Bar ── */}
            <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <button
                        onClick={() => router.push('/verification/pending')}
                        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
                    >
                        <span className="material-icons text-[18px]">arrow_back</span>
                        Back
                    </button>
                    <div className="hidden sm:block w-px h-6 bg-slate-200" />
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Reviewing Case
                        </span>
                        <span className="px-2.5 py-1 bg-slate-100/80 rounded-md text-xs font-bold text-slate-600 font-mono border border-slate-200">
                            {sampleId}
                        </span>
                        <span className="text-base font-bold text-slate-800 ml-1">
                            James D. Wickramasinghe
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1.5">
                        <span className="material-icons text-[16px] text-slate-400">person</span>
                        <span>42Y / Male</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="material-icons text-[16px] text-slate-400">business</span>
                        <span>Cardiology - 402B</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="material-icons text-[16px] text-slate-400">medical_services</span>
                        <span>Dr. A. Perera</span>
                    </div>
                    <span className="px-3 py-1 bg-red-100 text-red-700 text-[11px] font-bold rounded-md">
                        STAT Priority
                    </span>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 pb-12">

                {/* LEFT — Lab Results */}
                <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-800">
                            Current Lab Results: Full Blood Count
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">Last updated: 10 mins ago</span>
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
                                        <td className="px-5 py-3 text-slate-700 font-semibold text-[13px]">
                                            {row.parameter}
                                        </td>
                                        <td className={`px-4 py-3 text-[15px] font-bold ${row.isAbnormal ? 'text-red-600' : 'text-slate-800'}`}>
                                            {row.result}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500">
                                            {row.unit}
                                        </td>
                                        <td className="px-4 py-3">
                                            {row.flag === '—' ? (
                                                <span className="text-slate-400 text-sm">—</span>
                                            ) : (
                                                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-bold ${row.flag === 'H' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {row.flag}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500">
                                            {row.referenceRange}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Actions */}
                    <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-3 mt-auto">
                        <button
                            onClick={handleReturn}
                            className="h-10 px-5 text-sm font-bold border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2"
                        >
                            <span className="material-icons text-[18px]">keyboard_return</span>
                            Return for Verification
                        </button>
                        <button
                            onClick={handleApprove}
                            className="h-10 px-6 text-sm font-bold border-none rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm shadow-primary/30"
                        >
                            <span className="material-icons text-[18px]">check_circle</span>
                            Approve &amp; Release
                        </button>
                    </div>
                </div>

                {/* RIGHT — Side Panels */}
                <div className="flex flex-col gap-6">

                    {/* Instrument QC */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                            <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                                Instrument QC
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium">Sysmex XN-10S</span>
                        </div>
                        <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-100 flex flex-col gap-1.5">
                            <div className="text-[11px] font-medium text-slate-500">Run #882</div>
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                                <span className="text-[13px] font-bold text-emerald-700 tracking-wide">PASSED</span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">Last Calibrated: 2h 14m ago</div>
                        </div>
                    </div>

                    {/* Historical Comparison */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                            <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                                Historical Trends
                            </span>
                            <button
                                onClick={() => openChart('WBC')}
                                className="text-xs text-primary font-bold hover:underline"
                            >
                                View Chart →
                            </button>
                        </div>

                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr>
                                    {['Parameter', 'Current', '20 Oct', '15 Sep'].map((h) => (
                                        <th key={h} className={`py-2 px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100/80 ${h === 'Parameter' ? 'text-left' : 'text-right'}`}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {historicalData.map((row) => (
                                    <tr
                                        key={row.parameter}
                                        className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors cursor-pointer"
                                        onClick={() => openChart(row.parameter)}
                                    >
                                        <td className="py-2.5 px-2 text-xs font-bold text-primary underline">
                                            {row.parameter}
                                        </td>
                                        <td className="py-2.5 px-2 text-[13px] font-bold text-primary text-right">
                                            {row.current}
                                        </td>
                                        <td className="py-2.5 px-2 text-xs font-medium text-slate-500 text-right">
                                            {row.oct20}
                                        </td>
                                        <td className="py-2.5 px-2 text-xs font-medium text-slate-500 text-right">
                                            {row.sep15}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="text-[11px] text-slate-400 mt-2">Click any parameter to view its chart</p>
                    </div>

                    {/* MLT Notes */}
                    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                            <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                                MLT Notes
                            </span>
                        </div>
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                                <span className="text-white text-[10px] font-bold">SR</span>
                            </div>
                            <div className="pt-0.5">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-bold text-slate-700">S. Rathnayake</span>
                                    <span className="text-[10px] font-medium text-slate-400">10:41 AM</span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    "Sample was slightly hemolyzed upon receipt. Microscopic review confirmed leukocyte aggregation."
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
