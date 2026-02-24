import type { Priority, SampleStatus, Sample, CollectionHistoryEntry, LabelItem, Supply, AccessioningLogEntry, QCRun, Instrument, TestResult, BarcodeSearchResult } from '@/types/sample-lifecycle';

// ==========================================
// STATUS / PRIORITY COLORS
// ==========================================

export const PRIORITY_COLORS: Record<Priority, string> = {
    URGENT: 'bg-orange-100 text-orange-700',
    NORMAL: 'bg-blue-100 text-blue-700',
    STAT: 'bg-red-100 text-red-700',
};

export const SAMPLE_STATUS_COLORS: Record<string, string> = {
    PENDING_COLLECTION: 'bg-slate-100 text-slate-600',
    COLLECTED: 'bg-blue-100 text-blue-700',
    IN_TRANSIT: 'bg-cyan-100 text-cyan-700',
    RECEIVED_AT_LAB: 'bg-indigo-100 text-indigo-700',
    QUALITY_CHECK: 'bg-amber-100 text-amber-700',
    ACCEPTED: 'bg-emerald-100 text-emerald-700',
    REJECTED: 'bg-red-100 text-red-700',
    IN_TESTING: 'bg-violet-100 text-violet-700',
    RESULT_ENTERED: 'bg-purple-100 text-purple-700',
    SENT_FOR_VERIFICATION: 'bg-sky-100 text-sky-700',
    VERIFIED: 'bg-teal-100 text-teal-700',
    AUTHORIZED: 'bg-green-100 text-green-700',
    DISPATCHED: 'bg-emerald-100 text-emerald-700',
};

export const TUBE_COLOR_MAP: Record<string, string> = {
    EDTA_PURPLE: 'bg-purple-500',
    EDTA_LAVENDER: 'bg-purple-300',
    SST_GOLD: 'bg-yellow-400',
    SST_RED: 'bg-red-500',
    CITRATE_BLUE: 'bg-blue-400',
    HEPARIN_GREEN: 'bg-green-500',
    URINE_YELLOW: 'bg-yellow-300',
    OTHER: 'bg-gray-400',
};

export const FLAG_COLORS: Record<string, string> = {
    NORMAL: 'bg-emerald-100 text-emerald-700',
    LOW: 'bg-blue-100 text-blue-700',
    HIGH: 'bg-amber-100 text-amber-700',
    CRITICAL_LOW: 'bg-red-100 text-red-700',
    CRITICAL_HIGH: 'bg-red-100 text-red-700',
};

export const INSTRUMENT_STATUS_CONFIG = {
    online: { label: 'ONLINE', dot: 'bg-green-500', badge: 'bg-green-100 text-green-700' },
    offline: { label: 'OFFLINE', dot: 'bg-red-500', badge: 'bg-red-100 text-red-700' },
    busy: { label: 'BUSY', dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-700' },
};

export const QC_STATUS_CONFIG = {
    PASS: { label: 'PASS', className: 'bg-emerald-100 text-emerald-700' },
    FAIL: { label: 'FAIL', className: 'bg-red-100 text-red-700' },
    WARN: { label: 'WARN', className: 'bg-amber-100 text-amber-700' },
};

export function formatStatusLabel(s: SampleStatus | string): string {
    return s.replace(/_/g, ' ');
}

// ==========================================
// MOCK DATA – PHLEBOTOMY
// ==========================================

export const MOCK_PHLEBOTOMY_STATS = { pendingCollections: 12, urgentSamples: 3, collectedToday: 47, rejections: 2 };

export const MOCK_PHLEBOTOMY_WORKLIST: Sample[] = [
    { id: 's1', sampleId: 'S-90231', orderId: 'ORD-55210', patient: { id: 'p1', pid: 'DH-40281', name: 'Mohamed Shafi', age: 58, gender: 'M', wardRoom: 'Ward 3B — Bed 12' }, testType: 'FBC + CRP + ESR', testCodes: ['FBC', 'CRP', 'ESR'], priority: 'URGENT', status: 'PENDING_COLLECTION', tubeTypes: ['EDTA_PURPLE', 'SST_GOLD'], waitTimeMinutes: 25 },
    { id: 's2', sampleId: 'S-90232', orderId: 'ORD-55211', patient: { id: 'p2', pid: 'DH-40392', name: 'Kumari Jayawardena', age: 42, gender: 'F' }, testType: 'Lipid Profile + HbA1c', testCodes: ['Lipid', 'HbA1c'], priority: 'NORMAL', status: 'PENDING_COLLECTION', tubeTypes: ['SST_GOLD', 'EDTA_LAVENDER'], waitTimeMinutes: 45 },
    { id: 's3', sampleId: 'S-90233', orderId: 'ORD-55212', patient: { id: 'p3', pid: 'DH-40102', name: 'Nimal Perera', age: 64, gender: 'M', wardRoom: 'ICU — Bed 4' }, testType: 'Troponin I + UAE', testCodes: ['Troponin I', 'UAE'], priority: 'STAT', status: 'PENDING_COLLECTION', tubeTypes: ['EDTA_PURPLE', 'HEPARIN_GREEN'], waitTimeMinutes: 8 },
    { id: 's4', sampleId: 'S-90234', orderId: 'ORD-55213', patient: { id: 'p4', pid: 'DH-39801', name: 'Sandya Fernando', age: 35, gender: 'F' }, testType: 'Thyroid Panel (T3/T4/TSH)', testCodes: ['T3', 'T4', 'TSH'], priority: 'NORMAL', status: 'PENDING_COLLECTION', tubeTypes: ['SST_GOLD'], waitTimeMinutes: 60 },
    { id: 's5', sampleId: 'S-90235', orderId: 'ORD-55214', patient: { id: 'p5', pid: 'DH-39021', name: 'Ruwan Jayawardena', age: 71, gender: 'M', wardRoom: 'Ward 5A — Bed 8' }, testType: 'Blood Culture', testCodes: ['Blood Culture'], priority: 'STAT', status: 'PENDING_COLLECTION', tubeTypes: ['HEPARIN_GREEN'], waitTimeMinutes: 12 },
    { id: 's6', sampleId: 'S-90236', orderId: 'ORD-55215', patient: { id: 'p6', pid: 'DH-41091', name: 'Dilini Wickremasinghe', age: 28, gender: 'F' }, testType: 'Urine Culture', testCodes: ['Urine Culture'], priority: 'NORMAL', status: 'PENDING_COLLECTION', tubeTypes: ['URINE_YELLOW'], waitTimeMinutes: 35 },
];

export const MOCK_COLLECTION_HISTORY: CollectionHistoryEntry[] = [
    { id: 'h1', sampleId: 'S-90001', patientName: 'Mohamed Shafi', pid: 'DH-40281', testCodes: ['FBC', 'CRP', 'ESR'], priority: 'URGENT', status: 'COLLECTED', collectedAt: '08:30 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 18 },
    { id: 'h2', sampleId: 'S-90002', patientName: 'Kumari Jayawardena', pid: 'DH-40392', testCodes: ['Lipid', 'HbA1c'], priority: 'NORMAL', status: 'COLLECTED', collectedAt: '08:45 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 22 },
    { id: 'h3', sampleId: 'S-90003', patientName: 'Nimal Perera', pid: 'DH-40102', testCodes: ['Serum Electrolytes'], priority: 'NORMAL', status: 'REJECTED', collectedAt: '09:15 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 0 },
    { id: 'h4', sampleId: 'S-90004', patientName: 'Aruna De Silva', pid: 'DH-40531', testCodes: ['Troponin I', 'UAE'], priority: 'URGENT', status: 'COLLECTED', collectedAt: '09:45 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 14 },
    { id: 'h5', sampleId: 'S-90005', patientName: 'Ruwan Jayawardena', pid: 'DH-39021', testCodes: ['Blood Culture'], priority: 'STAT', status: 'IN_TRANSIT', collectedAt: '09:30 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 10 },
    { id: 'h6', sampleId: 'S-90006', patientName: 'Dilini W.', pid: 'DH-41091', testCodes: ['Urine Culture'], priority: 'NORMAL', status: 'COLLECTED', collectedAt: '09:10 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 10 },
];

export const MOCK_LABELS: LabelItem[] = [
    { id: 'l1', sampleId: 'S-90231', patientName: 'Mohamed Shafi', pid: 'DH-40281', testCodes: ['FBC', 'CRP'], tubeType: 'EDTA Purple', tubeColor: 'bg-purple-500', collectedAt: '08:30 AM', printCount: 2 },
    { id: 'l2', sampleId: 'S-90232', patientName: 'Kumari Jayawardena', pid: 'DH-40392', testCodes: ['Lipid', 'HbA1c'], tubeType: 'SST Gold', tubeColor: 'bg-yellow-400', collectedAt: '08:45 AM', printCount: 1 },
    { id: 'l3', sampleId: 'S-90233', patientName: 'Nimal Perera', pid: 'DH-40102', testCodes: ['Troponin I'], tubeType: 'EDTA Lavender', tubeColor: 'bg-purple-300', collectedAt: '09:00 AM', printCount: 1 },
    { id: 'l4', sampleId: 'S-90234', patientName: 'Ruwan Jayawardena', pid: 'DH-39021', testCodes: ['Blood Culture'], tubeType: 'Heparin Green', tubeColor: 'bg-green-500', collectedAt: '09:30 AM', printCount: 1 },
];

export const MOCK_SUPPLIES: Supply[] = [
    { id: 'sp1', name: 'EDTA Tubes (Purple)', category: 'Collection Tubes', tubeColor: 'bg-purple-500', currentStock: 120, minStock: 50, maxStock: 500, unit: 'tubes', lastRestocked: '2023-10-20', expiryDate: '2024-06-15' },
    { id: 'sp2', name: 'SST Tubes (Gold)', category: 'Collection Tubes', tubeColor: 'bg-yellow-400', currentStock: 30, minStock: 50, maxStock: 500, unit: 'tubes', lastRestocked: '2023-10-18', expiryDate: '2024-05-30' },
    { id: 'sp3', name: 'Citrate Tubes (Blue)', category: 'Collection Tubes', tubeColor: 'bg-blue-400', currentStock: 200, minStock: 50, maxStock: 500, unit: 'tubes', lastRestocked: '2023-10-22', expiryDate: '2024-08-10' },
    { id: 'sp4', name: 'Nitrile Gloves (M)', category: 'PPE', currentStock: 450, minStock: 100, maxStock: 1000, unit: 'pairs', lastRestocked: '2023-10-19', expiryDate: '2025-01-01' },
    { id: 'sp5', name: 'Alcohol Swabs', category: 'Consumables', currentStock: 15, minStock: 100, maxStock: 2000, unit: 'packs', lastRestocked: '2023-10-15', expiryDate: '2024-12-01' },
    { id: 'sp6', name: 'Butterfly Needles (21G)', category: 'Needles', currentStock: 85, minStock: 50, maxStock: 500, unit: 'units', lastRestocked: '2023-10-21', expiryDate: '2024-09-15' },
];

// ==========================================
// MOCK DATA – RECEPTION
// ==========================================

export const MOCK_RECEPTION_STATS = { samplesPending: 18, urgentSamples: 4, acceptedToday: 62, rejectionRate: '3.2%' };

export const MOCK_RECEPTION_SAMPLES: Sample[] = [
    { id: 'r1', sampleId: 'S-90231', orderId: 'ORD-55210', patient: { id: 'p1', pid: 'DH-40281', name: 'Jane Doe', age: 58, gender: 'F' }, testType: 'HbA1c + Lipid Profile', testCodes: ['HbA1c', 'Lipid'], priority: 'NORMAL', status: 'RECEIVED_AT_LAB', tubeTypes: ['SST_GOLD', 'EDTA_LAVENDER'], collectionTime: '08:30 AM', receivedTime: '09:15 AM' },
    { id: 'r2', sampleId: 'S-90232', orderId: 'ORD-55211', patient: { id: 'p2', pid: 'DH-40392', name: 'Kumari J.', age: 42, gender: 'F' }, testType: 'Full Blood Count', testCodes: ['FBC'], priority: 'URGENT', status: 'RECEIVED_AT_LAB', tubeTypes: ['EDTA_PURPLE'], collectionTime: '08:45 AM', receivedTime: '09:20 AM' },
    { id: 'r3', sampleId: 'S-90233', orderId: 'ORD-55212', patient: { id: 'p3', pid: 'DH-40102', name: 'Nimal Perera', age: 64, gender: 'M' }, testType: 'Thyroid Panel', testCodes: ['T3', 'T4', 'TSH'], priority: 'NORMAL', status: 'QUALITY_CHECK', tubeTypes: ['SST_GOLD'], collectionTime: '09:00 AM', receivedTime: '09:35 AM' },
    { id: 'r4', sampleId: 'S-90234', orderId: 'ORD-55213', patient: { id: 'p4', pid: 'DH-39801', name: 'Sandya F.', age: 35, gender: 'F' }, testType: 'Urine Culture', testCodes: ['Urine Culture'], priority: 'STAT', status: 'RECEIVED_AT_LAB', tubeTypes: ['URINE_YELLOW'], collectionTime: '09:15 AM', receivedTime: '09:45 AM' },
    { id: 'r5', sampleId: 'S-90235', orderId: 'ORD-55214', patient: { id: 'p5', pid: 'DH-41002', name: 'Aruna De Silva', age: 50, gender: 'M' }, testType: 'Serum Electrolytes', testCodes: ['Na', 'K', 'Cl'], priority: 'URGENT', status: 'RECEIVED_AT_LAB', tubeTypes: ['HEPARIN_GREEN'], collectionTime: '09:30 AM', receivedTime: '10:00 AM' },
];

export const MOCK_ACCESSION_LOGS: AccessioningLogEntry[] = [
    { id: 'al1', sampleId: 'S-90231', patientName: 'Jane Doe', pid: 'DH-40281', testType: 'HbA1c + Lipid Profile', priority: 'NORMAL', action: 'VERIFIED', status: 'ACCEPTED', performedBy: 'Lab Tech Silva', timestamp: '10:30 AM', notes: '' },
    { id: 'al2', sampleId: 'S-90199', patientName: 'Ravi K.', pid: 'DH-40012', testType: 'Full Blood Count', priority: 'URGENT', action: 'REJECTED', status: 'REJECTED', performedBy: 'Lab Tech Silva', timestamp: '10:35 AM', notes: 'Hemolyzed sample — recollection requested' },
    { id: 'al3', sampleId: 'S-90228', patientName: 'Kumari J.', pid: 'DH-40392', testType: 'Lipid Profile', priority: 'NORMAL', action: 'VERIFIED', status: 'ACCEPTED', performedBy: 'Lab Tech Perera', timestamp: '10:42 AM', notes: '' },
    { id: 'al4', sampleId: 'S-90215', patientName: 'Aruna De Silva', pid: 'DH-41002', testType: 'Thyroid Panel', priority: 'URGENT', action: 'VERIFIED', status: 'ACCEPTED', performedBy: 'Lab Tech Perera', timestamp: '10:52 AM', notes: '' },
    { id: 'al5', sampleId: 'S-90199', patientName: 'Saman Perera', pid: 'DH-40531', testType: 'Urine Culture', priority: 'NORMAL', action: 'REJECTED', status: 'REJECTED', performedBy: 'Lab Tech Silva', timestamp: '10:55 AM', notes: 'Contaminated container' },
    { id: 'al6', sampleId: 'S-90241', patientName: 'Chaminda F.', pid: 'DH-39021', testType: 'Blood Culture', priority: 'URGENT', action: 'VERIFIED', status: 'ACCEPTED', performedBy: 'Lab Tech Perera', timestamp: '11:05 AM', notes: 'STAT — ICU patient' },
];

export const MOCK_BARCODE_RESULT: BarcodeSearchResult = {
    sampleId: 'S-90231', patientName: 'Jane Doe', pid: 'DH-40281',
    testType: 'HbA1c + Lipid Profile', testCodes: ['HbA1c', 'Lipid Profile'],
    collectedAt: '08:30 AM', collectedBy: 'Dr. Aritha Perera',
    tubeType: 'SST Gold', tubeColorClass: 'bg-yellow-400',
    accessionedAt: '09:15 AM', labNo: 'LAB-2023-04521',
};

// ==========================================
// MOCK DATA – MLT TESTING
// ==========================================

export const MOCK_MLT_STATS = { pendingTests: 24, rejectedTests: 3, rejectedSince: '08:00 AM', pendingSince: '07:00 AM', criticalResults: 2, myDrafts: 5 };

export const MOCK_MLT_WORKLIST: Sample[] = [
    { id: 'm1', sampleId: 'S-90231', orderId: 'ORD-55210', patient: { id: 'p1', pid: 'DH-40281', name: 'Mohamed Shafi', age: 58, gender: 'M' }, testType: 'Full Blood Count', testCodes: ['FBC'], priority: 'URGENT', status: 'IN_TESTING', tubeTypes: ['EDTA_PURPLE'], department: 'Haematology' },
    { id: 'm2', sampleId: 'S-90232', orderId: 'ORD-55211', patient: { id: 'p2', pid: 'DH-40392', name: 'Kumari J.', age: 42, gender: 'F' }, testType: 'Lipid Profile', testCodes: ['Lipid'], priority: 'NORMAL', status: 'ACCEPTED', tubeTypes: ['SST_GOLD'], department: 'Biochemistry' },
    { id: 'm3', sampleId: 'S-90233', orderId: 'ORD-55212', patient: { id: 'p3', pid: 'DH-40102', name: 'Nimal Perera', age: 64, gender: 'M' }, testType: 'Thyroid Panel', testCodes: ['T3', 'T4', 'TSH'], priority: 'NORMAL', status: 'ACCEPTED', tubeTypes: ['SST_GOLD'], department: 'Immunology' },
    { id: 'm4', sampleId: 'S-90234', orderId: 'ORD-55213', patient: { id: 'p4', pid: 'DH-39801', name: 'Sandya Fernando', age: 35, gender: 'F' }, testType: 'HbA1c', testCodes: ['HbA1c'], priority: 'NORMAL', status: 'IN_TESTING', tubeTypes: ['EDTA_LAVENDER'], department: 'Biochemistry' },
    { id: 'm5', sampleId: 'S-90235', orderId: 'ORD-55214', patient: { id: 'p5', pid: 'DH-39021', name: 'Ruwan J.', age: 71, gender: 'M' }, testType: 'Blood Culture', testCodes: ['Blood Culture'], priority: 'STAT', status: 'ACCEPTED', tubeTypes: ['HEPARIN_GREEN'], department: 'Microbiology' },
];

export const MOCK_MLT_ALL_WORKLIST: Sample[] = [
    ...MOCK_MLT_WORKLIST,
    { id: 'm6', sampleId: 'S-90236', orderId: 'ORD-55215', patient: { id: 'p6', pid: 'DH-41091', name: 'Dilini W.', age: 28, gender: 'F' }, testType: 'Urine Culture', testCodes: ['Urine Culture'], priority: 'NORMAL', status: 'RESULT_ENTERED', tubeTypes: ['URINE_YELLOW'], department: 'Microbiology' },
    { id: 'm7', sampleId: 'S-90237', orderId: 'ORD-55216', patient: { id: 'p7', pid: 'DH-38001', name: 'Chaminda F.', age: 45, gender: 'M' }, testType: 'Serum Electrolytes', testCodes: ['Na', 'K', 'Cl'], priority: 'URGENT', status: 'SENT_FOR_VERIFICATION', tubeTypes: ['HEPARIN_GREEN'], department: 'Biochemistry' },
];

export const MOCK_RESULT_ENTRY: { sample: Sample; results: TestResult[] } = {
    sample: { id: 'm1', sampleId: 'S-90231', orderId: 'ORD-55210', patient: { id: 'p1', pid: 'DH-40281', name: 'Mohamed Shafi', age: 58, gender: 'M' }, testType: 'Full Blood Count', testCodes: ['FBC'], priority: 'URGENT', status: 'IN_TESTING', tubeTypes: ['EDTA_PURPLE'], department: 'Haematology' },
    results: [
        { parameterId: 'r1', parameterName: 'WBC', result: 12.5, unit: '×10⁹/L', referenceRangeLow: 4.0, referenceRangeHigh: 11.0, flag: 'HIGH', isCritical: false },
        { parameterId: 'r2', parameterName: 'RBC', result: 4.8, unit: '×10¹²/L', referenceRangeLow: 4.5, referenceRangeHigh: 5.5, flag: 'NORMAL', isCritical: false },
        { parameterId: 'r3', parameterName: 'Hemoglobin', result: 13.2, unit: 'g/dL', referenceRangeLow: 13.0, referenceRangeHigh: 17.0, flag: 'NORMAL', isCritical: false },
        { parameterId: 'r4', parameterName: 'Hematocrit', result: 40.1, unit: '%', referenceRangeLow: 38.0, referenceRangeHigh: 50.0, flag: 'NORMAL', isCritical: false },
        { parameterId: 'r5', parameterName: 'Platelets', result: 45, unit: '×10⁹/L', referenceRangeLow: 150, referenceRangeHigh: 400, flag: 'CRITICAL_LOW', isCritical: true },
        { parameterId: 'r6', parameterName: 'MCV', result: 88.2, unit: 'fL', referenceRangeLow: 80, referenceRangeHigh: 100, flag: 'NORMAL', isCritical: false },
        { parameterId: 'r7', parameterName: 'MCH', result: 29.1, unit: 'pg', referenceRangeLow: 27, referenceRangeHigh: 33, flag: 'NORMAL', isCritical: false },
        { parameterId: 'r8', parameterName: 'Neutrophils', result: 78, unit: '%', referenceRangeLow: 40, referenceRangeHigh: 70, flag: 'HIGH', isCritical: false },
    ],
};

export const MOCK_QC_RUNS: QCRun[] = [
    { id: 'qc1', instrument: 'Sysmex XN-1000', testGroup: 'Full Blood Count', level: 'Normal', result: '5.2', expected: '5.0 ± 0.3', sd: '0.7 SD', status: 'PASS', performedBy: 'MLT Aritha', timestamp: '07:30 AM' },
    { id: 'qc2', instrument: 'Sysmex XN-1000', testGroup: 'Full Blood Count', level: 'Low', result: '2.1', expected: '2.0 ± 0.2', sd: '0.5 SD', status: 'PASS', performedBy: 'MLT Aritha', timestamp: '07:32 AM' },
    { id: 'qc3', instrument: 'Cobas c501', testGroup: 'Lipid Panel', level: 'Normal', result: '198', expected: '200 ± 8', sd: '-0.25 SD', status: 'PASS', performedBy: 'MLT Silva', timestamp: '07:45 AM' },
    { id: 'qc4', instrument: 'Cobas c501', testGroup: 'HbA1c', level: 'High', result: '9.8', expected: '8.5 ± 0.4', sd: '3.25 SD', status: 'FAIL', performedBy: 'MLT Silva', timestamp: '07:48 AM' },
    { id: 'qc5', instrument: 'Cobas e411', testGroup: 'Thyroid Panel', level: 'Normal', result: '4.1', expected: '4.0 ± 0.5', sd: '0.2 SD', status: 'PASS', performedBy: 'MLT Perera', timestamp: '08:00 AM' },
    { id: 'qc6', instrument: 'Cobas e411', testGroup: 'Cortisol', level: 'Low', result: '3.8', expected: '5.0 ± 0.8', sd: '-1.5 SD', status: 'WARN', performedBy: 'MLT Perera', timestamp: '08:05 AM' },
];

export const MOCK_INSTRUMENTS: Instrument[] = [
    { id: 'i1', name: 'Sysmex XN-1000', type: 'Haematology Analyser', model: 'XN-1000', serial: 'SYS-2021-4421', status: 'online', lastSync: '2 mins ago', testsToday: 142, location: 'Haematology Lab — Bench 1', qcStatus: 'PASS' },
    { id: 'i2', name: 'Cobas c501', type: 'Chemistry Analyser', model: 'c501', serial: 'COB-2020-3312', status: 'online', lastSync: '5 mins ago', testsToday: 98, location: 'Biochemistry Lab — Bench 2', qcStatus: 'FAIL' },
    { id: 'i3', name: 'BioMérieux VITEK 2', type: 'Microbiology ID/AST', model: 'VITEK 2', serial: 'VIT-2022-0091', status: 'offline', lastSync: '45 mins ago', testsToday: 12, location: 'Microbiology Lab — Bench 4', qcStatus: 'PASS' },
    { id: 'i4', name: 'Cobas e411', type: 'Immunoassay Analyser', model: 'e411', serial: 'COB-2019-5521', status: 'busy', lastSync: '1 min ago', testsToday: 64, location: 'Immunology Lab — Bench 3', qcStatus: 'WARN' },
];
