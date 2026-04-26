'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AxiosError } from 'axios';
import {
    getSampleResults,
    saveDraftResults,
    submitResults,
    type ResultParameter,
    type SampleResults,
    type SubmitResultsRequest,
} from '@/lib/api';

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

type EditableParameter = ResultParameter & {
    result: string;
    flag: string;
};

type DisplayResultFlag = 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL_HIGH' | 'CRITICAL_LOW';

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ResultEntryPage() {
    const searchParams = useSearchParams();
    const sampleId = searchParams.get('sampleId');

    const [sample, setSample] = useState<SampleResults | null>(null);
    const [parameters, setParameters] = useState<EditableParameter[]>([]);
    const [mltNotes, setMltNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [savingDraft, setSavingDraft] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const isReadOnly = sample?.status === 'SENT_FOR_VERIFICATION';

    const loadSample = useCallback(async () => {
        if (!sampleId) {
            setLoading(false);
            setError('No sample was selected. Please open result entry from the MLT worklist.');
            return;
        }

        if (!UUID_PATTERN.test(sampleId)) {
            setLoading(false);
            setError('Invalid sample reference. Please open result entry from the MLT worklist.');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const data = await getSampleResults(sampleId);
            setSample(data);
            setParameters(
                data.results.map((parameter) => ({
                    ...parameter,
                    result: parameter.result ?? '',
                    flag: parameter.flag ?? '',
                }))
            );
            setMltNotes(data.mltNotes ?? '');
        } catch (err) {
            console.error('Failed to load sample results', err);
            setError(getApiErrorMessage(err, 'Failed to load sample result details. Please try again.'));
        } finally {
            setLoading(false);
        }
    }, [sampleId]);

    useEffect(() => {
        void loadSample();
    }, [loadSample]);

    const handleResultChange = (parameterId: string, value: string) => {
        setParameters((current) =>
            current.map((parameter) =>
                parameter.parameterId === parameterId ? { ...parameter, result: value } : parameter
            )
        );
    };

    const enteredParameters = useMemo(
        () => parameters.filter((parameter) => parameter.result.trim().length > 0),
        [parameters]
    );

    const hasCritical = useMemo(
        () => parameters.some((parameter) => getDisplayFlag(parameter)?.startsWith('CRITICAL')),
        [parameters]
    );

    const buildPayload = (useAllParameters: boolean): SubmitResultsRequest | null => {
        if (!sample) {
            return null;
        }

        const source = useAllParameters ? parameters : enteredParameters;

        if (source.length === 0) {
            return null;
        }

        return {
            sampleId: sample.sampleId,
            results: source.map((parameter) => ({
                parameterId: parameter.parameterId,
                result: parameter.result.trim(),
                flag: parameter.flag || undefined,
            })),
            mltNotes: mltNotes.trim() || undefined,
        };
    };

    const handleSaveDraft = async () => {
        if (!sampleId) {
            setError('No sample was selected. Please return to the MLT worklist.');
            return;
        }

        if (isReadOnly) {
            setError('This sample has already been sent for verification and cannot be edited.');
            return;
        }

        const payload = buildPayload(false);
        if (!payload) {
            setError('Enter at least one result before saving a draft.');
            return;
        }

        setSavingDraft(true);
        setError(null);
        setSuccessMessage(null);

        try {
            await saveDraftResults(sampleId, payload);
            setSuccessMessage('Draft saved successfully.');
            await loadSample();
        } catch (err) {
            console.error('Failed to save draft results', err);
            setError(getApiErrorMessage(err, 'Failed to save draft results. Please try again.'));
        } finally {
            setSavingDraft(false);
        }
    };

    const handleSubmit = async () => {
        if (!sampleId) {
            setError('No sample was selected. Please return to the MLT worklist.');
            return;
        }

        if (isReadOnly) {
            setError('This sample has already been sent for verification and cannot be edited.');
            return;
        }

        const hasMissingResults = parameters.some((parameter) => parameter.result.trim().length === 0);
        if (hasMissingResults) {
            setError('Enter all required parameter results before submitting.');
            return;
        }

        const payload = buildPayload(true);
        if (!payload) {
            setError('No results are available to submit.');
            return;
        }

        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        try {
            await submitResults(sampleId, payload);
            setSuccessMessage('Results submitted for verification successfully.');
            await loadSample();
        } catch (err) {
            console.error('Failed to submit results', err);
            setError(getApiErrorMessage(err, 'Failed to submit results. Please try again.'));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)] -m-8 bg-slate-50/50">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
                    <p className="mt-3 text-sm text-slate-500">Loading result entry details...</p>
                </div>
            </div>
        );
    }

    if (!sample) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)] -m-8 bg-slate-50/50">
                <div className="rounded-2xl border border-slate-200 bg-white px-8 py-10 text-center shadow-sm">
                    <p className="text-base font-semibold text-slate-800">Result entry unavailable</p>
                    <p className="text-sm text-slate-500 mt-2">{error ?? 'Sample details could not be loaded.'}</p>
                    <Link
                        href="/mlt/worklist"
                        className="inline-flex items-center gap-1 mt-5 text-sm font-semibold text-primary hover:underline"
                    >
                        <span className="material-icons text-sm">chevron_left</span>
                        Back to Worklist
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex gap-0 min-h-[calc(100vh-64px)] -m-8">
            <div className="w-[260px] flex-shrink-0 bg-white border-r border-slate-200/80 flex flex-col">
                <div className="p-4 flex-1">
                    <Link
                        href="/mlt/worklist"
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-primary transition-colors mb-4"
                    >
                        <span className="material-icons text-sm">chevron_left</span>
                        Back to Worklist
                    </Link>

                    {hasCritical && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 mb-5">
                            <div className="flex items-start gap-2">
                                <span className="material-icons text-amber-600 text-base mt-0.5">warning</span>
                                <p className="text-[11px] text-amber-700 font-semibold leading-snug">
                                    Critical flags are present in this result set. Review carefully before submission.
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="bg-primary rounded-xl px-3 py-2 mb-4">
                        <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider">Patient Information</p>
                    </div>

                    <div className="space-y-3.5 text-[11px]">
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Patient Name</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{sample.patientName}</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Status</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{sample.status.replace(/_/g, ' ')}</p>
                        </div>
                        <div>
                            <p className="font-bold text-slate-400 uppercase tracking-wider">Order ID</p>
                            <p className="font-semibold text-slate-700 mt-0.5">{sample.orderId}</p>
                        </div>
                    </div>

                    <div className="mt-5">
                        <div className="bg-primary rounded-xl px-3 py-2 mb-3">
                            <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider">Sample Details</p>
                        </div>
                        <div className="space-y-3.5 text-[11px]">
                            <div>
                                <p className="font-bold text-slate-400 uppercase tracking-wider">Barcode</p>
                                <p className="font-semibold text-primary mt-0.5">{sample.barcode}</p>
                            </div>
                            <div>
                                <p className="font-bold text-slate-400 uppercase tracking-wider">Test</p>
                                <p className="font-semibold text-slate-700 mt-0.5">{sample.testName}</p>
                            </div>
                            <div>
                                <p className="font-bold text-slate-400 uppercase tracking-wider">Entered Parameters</p>
                                <p className="font-semibold text-slate-700 mt-0.5">
                                    {enteredParameters.length} / {parameters.length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 min-w-0 bg-slate-50/50 p-6 overflow-y-auto">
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
                            Sample: {sample.barcode} / {sample.patientName}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => void handleSaveDraft()}
                            disabled={savingDraft || submitting || isReadOnly}
                            className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="material-icons text-base">save</span>
                            {savingDraft ? 'Saving...' : 'Save Draft'}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {isReadOnly && (
                    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        This sample has already been sent for verification and cannot be edited.
                    </div>
                )}

                {successMessage && (
                    <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {successMessage}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 mb-5">
                    <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-100">
                        <h3 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider">
                            {sample.testName}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {parameters.length} Parameters
                        </span>
                    </div>

                    <div className="grid grid-cols-[1fr_120px_80px_140px_100px] px-6 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 bg-slate-50/40">
                        <span>Parameter</span>
                        <span className="text-center">Result</span>
                        <span className="text-center">Unit</span>
                        <span className="text-center">Reference Range</span>
                        <span className="text-right">Flag</span>
                    </div>

                    {parameters.map((parameter) => {
                        const displayFlag = getDisplayFlag(parameter);
                        const isCritical = displayFlag?.startsWith('CRITICAL');
                        const isAbnormal = displayFlag && displayFlag !== 'NORMAL';
                        const flagClass = displayFlag ? FLAG_STYLES[displayFlag] ?? 'bg-slate-100 text-slate-600' : 'bg-slate-100 text-slate-600';
                        const flagLabel = displayFlag ? FLAG_LABELS[displayFlag] ?? displayFlag : 'UNFLAGGED';

                        return (
                            <div
                                key={parameter.parameterId}
                                className={`grid grid-cols-[1fr_120px_80px_140px_100px] items-center px-6 py-3.5 border-b border-slate-50 last:border-0 transition-colors ${isCritical ? 'bg-red-50/40' : 'hover:bg-slate-50/50'
                                    }`}
                            >
                                <span className="text-sm font-semibold text-slate-700">{parameter.parameterName}</span>
                                <div className="flex justify-center">
                                    <input
                                        type="text"
                                        value={parameter.result}
                                        onChange={(event) =>
                                            handleResultChange(parameter.parameterId, event.target.value)
                                        }
                                        disabled={isReadOnly}
                                        className={`w-24 px-3 py-1.5 text-sm font-bold text-center border rounded-lg focus:outline-none focus:ring-2 transition-all ${isCritical
                                                ? 'border-red-300 bg-red-50 text-red-700 focus:ring-red-200'
                                                : isAbnormal
                                                    ? 'border-amber-200 bg-amber-50/50 text-amber-700 focus:ring-amber-200'
                                                    : 'border-slate-200 bg-white text-slate-800 focus:ring-primary/20'
                                            } disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-200`}
                                    />
                                </div>
                                <span className="text-xs text-slate-400 text-center">{parameter.unit || '-'}</span>
                                <span className={`text-xs text-center ${isAbnormal ? 'text-primary font-semibold' : 'text-slate-400'}`}>
                                    {formatReferenceRange(parameter)}
                                </span>
                                <div className="flex justify-end">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide ${flagClass}`}>
                                        {flagLabel}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        MLT Notes
                    </label>
                    <textarea
                        rows={4}
                        value={mltNotes}
                        onChange={(event) => setMltNotes(event.target.value)}
                        disabled={isReadOnly}
                        placeholder="Add MLT notes for this sample..."
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                    />
                </div>

                <div className="flex justify-end gap-3 mt-5">
                    <button
                        type="button"
                        onClick={() => void handleSubmit()}
                        disabled={submitting || savingDraft || isReadOnly}
                        className="flex items-center gap-1.5 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="material-icons text-sm">send</span>
                        {submitting ? 'Submitting...' : 'Submit for Verification'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function formatReferenceRange(parameter: ResultParameter) {
    const low = parameter.refLow ?? null;
    const high = parameter.refHigh ?? null;

    if (low === null && high === null) {
        return '-';
    }

    if (low !== null && high !== null) {
        return `${low} - ${high}`;
    }

    if (low !== null) {
        return `>= ${low}`;
    }

    return `<= ${high}`;
}

function getDisplayFlag(parameter: ResultParameter): DisplayResultFlag | null {
    if (!parameter.result?.trim()) {
        return null;
    }

    const backendFlag = parameter.flag as DisplayResultFlag | null;
    if (backendFlag === 'CRITICAL_HIGH' || backendFlag === 'CRITICAL_LOW') {
        return backendFlag;
    }

    const numericResult = parseNumericValue(parameter.result);

    if (numericResult !== null) {
        const refLow = parameter.refLow ?? null;
        const refHigh = parameter.refHigh ?? null;

        if (refLow !== null && numericResult < Number(refLow)) {
            return 'LOW';
        }

        if (refHigh !== null && numericResult > Number(refHigh)) {
            return 'HIGH';
        }

        if (refLow !== null || refHigh !== null) {
            return 'NORMAL';
        }
    }

    return backendFlag ?? null;
}

function parseNumericValue(value: string | null | undefined) {
    if (!value?.trim()) {
        return null;
    }

    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : null;
}

function getApiErrorMessage(error: unknown, fallbackMessage: string) {
    if (error instanceof AxiosError) {
        const responseMessage = error.response?.data?.message;

        if (typeof responseMessage === 'string' && responseMessage.trim()) {
            return responseMessage;
        }
    }

    if (error instanceof Error && error.message.trim()) {
        return error.message;
    }

    return fallbackMessage;
}
