// src/mock/phlebotomy.mock.ts

export interface PhlebPatient {
    name: string;
    pid: string;
    age: number;
    gender: string;
    wardRoom?: string;
}

export interface PhlebSample {
    id: string;
    sampleId: string;
    orderId: string;
    patient: PhlebPatient;
    priority: 'STAT' | 'URGENT' | 'NORMAL';
    testType: string;
    testCodes: string[];
    tubeTypes: string[];
    waitTimeMinutes: number;
    status?: string;
}

export const MOCK_WORKLIST: PhlebSample[] = [
    { id: 'p1', sampleId: 'S-90010', orderId: 'ORD-22100', patient: { name: 'Mohamed Shafi', pid: 'DH-40281', age: 44, gender: 'Male', wardRoom: 'ICU — Bed 02' }, priority: 'STAT', testType: 'Full Blood Count', testCodes: ['FBC', 'CRP'], tubeTypes: ['EDTA', 'SST'], waitTimeMinutes: 5 },
    { id: 'p2', sampleId: 'S-90011', orderId: 'ORD-22101', patient: { name: 'Anula Rathnayake', pid: 'DH-38822', age: 58, gender: 'Female' }, priority: 'NORMAL', testType: 'Lipid Profile', testCodes: ['Lipid', 'Gluc'], tubeTypes: ['SST'], waitTimeMinutes: 18 },
    { id: 'p3', sampleId: 'S-90012', orderId: 'ORD-22102', patient: { name: 'Devin Samarasinghe', pid: 'DH-41002', age: 32, gender: 'Male' }, priority: 'URGENT', testType: 'Blood Culture', testCodes: ['BC'], tubeTypes: ['PLAIN'], waitTimeMinutes: 35 },
    { id: 'p4', sampleId: 'S-90013', orderId: 'ORD-22103', patient: { name: 'Kanthi Wijetunge', pid: 'DH-40531', age: 67, gender: 'Female', wardRoom: 'Ward 3 — Bed 11' }, priority: 'STAT', testType: 'Thyroid Panel', testCodes: ['TSH', 'T4'], tubeTypes: ['SST'], waitTimeMinutes: 8 },
    { id: 'p5', sampleId: 'S-90014', orderId: 'ORD-22104', patient: { name: 'Ruwan Jayawardena', pid: 'DH-39021', age: 50, gender: 'Male' }, priority: 'NORMAL', testType: 'Urine Culture', testCodes: ['UC'], tubeTypes: ['URINE'], waitTimeMinutes: 12 },
    { id: 'p6', sampleId: 'S-90015', orderId: 'ORD-22105', patient: { name: 'Priya Rajan', pid: 'DH-41091', age: 27, gender: 'Female' }, priority: 'NORMAL', testType: 'HbA1c', testCodes: ['HbA1c'], tubeTypes: ['EDTA'], waitTimeMinutes: 22 },
    { id: 'p7', sampleId: 'S-90016', orderId: 'ORD-22106', patient: { name: 'Nimal Perera', pid: 'DH-38200', age: 61, gender: 'Male', wardRoom: 'CCU — Bed 01' }, priority: 'URGENT', testType: 'Serum Electrolytes', testCodes: ['Na', 'K', 'Cl'], tubeTypes: ['HEPARIN'], waitTimeMinutes: 40 },
    { id: 'p8', sampleId: 'S-90017', orderId: 'ORD-22107', patient: { name: 'Sanduni Wickramasinghe', pid: 'DH-37450', age: 34, gender: 'Female' }, priority: 'NORMAL', testType: 'PT/INR', testCodes: ['PT', 'INR'], tubeTypes: ['CITRATE'], waitTimeMinutes: 15 },
];

export const MOCK_DASHBOARD_STATS = {
    pendingCollections: 24,
    urgentSamples: 5,
    collectedToday: 61,
    rejections: 3,
};

export const MOCK_COLLECTION_HISTORY = [
    { id: 'h1', sampleId: 'S-90001', patientName: 'Mohamed Shafi', pid: 'DH-40281', testCodes: ['FBC', 'CRP', 'ESR'], priority: 'URGENT' as const, status: 'COLLECTED' as const, collectedAt: '10:22 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 22 },
    { id: 'h2', sampleId: 'S-90002', patientName: 'Anula Rathnayake', pid: 'DH-38822', testCodes: ['Lipid Profile', 'HbA1c'], priority: 'NORMAL' as const, status: 'COLLECTED' as const, collectedAt: '10:15 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 8 },
    { id: 'h3', sampleId: 'S-90003', patientName: 'Devin Samarasinghe', pid: 'DH-41002', testCodes: ['PT/INR'], priority: 'NORMAL' as const, status: 'REJECTED' as const, collectedAt: '09:58 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 5 },
    { id: 'h4', sampleId: 'S-90004', patientName: 'Kanthi Wijetunge', pid: 'DH-40531', testCodes: ['Troponin I', 'UAE'], priority: 'URGENT' as const, status: 'COLLECTED' as const, collectedAt: '09:45 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 14 },
    { id: 'h5', sampleId: 'S-90005', patientName: 'Ruwan Jayawardena', pid: 'DH-39021', testCodes: ['Blood Culture'], priority: 'STAT' as const, status: 'IN_TRANSIT' as const, collectedAt: '09:30 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 3 },
    { id: 'h6', sampleId: 'S-90006', patientName: 'Priya Rajan', pid: 'DH-41091', testCodes: ['Urine Culture'], priority: 'NORMAL' as const, status: 'COLLECTED' as const, collectedAt: '09:10 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 10 },
    { id: 'h7', sampleId: 'S-90007', patientName: 'Nimal Perera', pid: 'DH-38200', testCodes: ['Na', 'K', 'Cl'], priority: 'URGENT' as const, status: 'COLLECTED' as const, collectedAt: '08:55 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 18 },
    { id: 'h8', sampleId: 'S-90008', patientName: 'Sanduni Wickramasinghe', pid: 'DH-37450', testCodes: ['TSH', 'T4'], priority: 'NORMAL' as const, status: 'COLLECTED' as const, collectedAt: '08:40 AM', collectedBy: 'Dr. Aritha Perera', waitTime: 7 },
];
