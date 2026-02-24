// ==========================================
// SAMPLE LIFECYCLE TYPES
// ==========================================

export type Priority = 'URGENT' | 'NORMAL' | 'STAT';

export type SampleStatus =
    | 'PENDING_COLLECTION'
    | 'COLLECTED'
    | 'IN_TRANSIT'
    | 'RECEIVED_AT_LAB'
    | 'QUALITY_CHECK'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'IN_TESTING'
    | 'RESULT_ENTERED'
    | 'SENT_FOR_VERIFICATION'
    | 'VERIFIED'
    | 'AUTHORIZED'
    | 'DISPATCHED';

export type TubeType =
    | 'EDTA_PURPLE'
    | 'EDTA_LAVENDER'
    | 'SST_GOLD'
    | 'SST_RED'
    | 'CITRATE_BLUE'
    | 'HEPARIN_GREEN'
    | 'URINE_YELLOW'
    | 'OTHER';

export interface SamplePatient {
    id: string;
    pid: string;
    name: string;
    age: number;
    gender: 'M' | 'F';
    wardRoom?: string;
    mrn?: string;
}

export interface Sample {
    id: string;
    sampleId: string;
    orderId: string;
    patient: SamplePatient;
    testType: string;
    testCodes: string[];
    priority: Priority;
    status: SampleStatus;
    tubeTypes: TubeType[];
    collectionTime?: string;
    receivedTime?: string;
    waitTimeMinutes?: number;
    collectorName?: string;
    notes?: string;
    department?: string;
}

export interface TestResult {
    parameterId: string;
    parameterName: string;
    result: string | number;
    unit: string;
    referenceRangeLow: number;
    referenceRangeHigh: number;
    flag: 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL_LOW' | 'CRITICAL_HIGH';
    isCritical: boolean;
}

export interface ResultEntry {
    sampleId: string;
    testType: string;
    results: TestResult[];
    mltNotes: string;
    criticalNotified: boolean;
    submittedAt: string;
    submittedBy: string;
}

export interface CollectionHistoryEntry {
    id: string;
    sampleId: string;
    patientName: string;
    pid: string;
    testCodes: string[];
    priority: Priority;
    status: 'COLLECTED' | 'REJECTED' | 'IN_TRANSIT';
    collectedAt: string;
    collectedBy: string;
    waitTime: number;
}

export interface LabelItem {
    id: string;
    sampleId: string;
    patientName: string;
    pid: string;
    testCodes: string[];
    tubeType: string;
    tubeColor: string;
    collectedAt: string;
    printCount: number;
}

export interface Supply {
    id: string;
    name: string;
    category: string;
    tubeColor?: string;
    currentStock: number;
    minStock: number;
    maxStock: number;
    unit: string;
    lastRestocked: string;
    expiryDate: string;
}

export interface AccessioningLogEntry {
    id: string;
    sampleId: string;
    patientName: string;
    pid: string;
    testType: string;
    priority: Priority;
    action: 'VERIFIED' | 'REJECTED';
    status: SampleStatus;
    performedBy: string;
    timestamp: string;
    notes: string;
}

export interface QCRun {
    id: string;
    instrument: string;
    testGroup: string;
    level: string;
    result: string;
    expected: string;
    sd: string;
    status: 'PASS' | 'FAIL' | 'WARN';
    performedBy: string;
    timestamp: string;
}

export type InstrumentStatus = 'online' | 'offline' | 'busy';

export interface Instrument {
    id: string;
    name: string;
    type: string;
    model: string;
    serial: string;
    status: InstrumentStatus;
    lastSync: string;
    testsToday: number;
    location: string;
    qcStatus: string;
}

export interface BarcodeSearchResult {
    sampleId: string;
    patientName: string;
    pid: string;
    testType: string;
    testCodes: string[];
    collectedAt: string;
    collectedBy: string;
    tubeType: string;
    tubeColorClass: string;
    accessionedAt: string;
    labNo: string;
}
