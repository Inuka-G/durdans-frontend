import axiosInstance from './axios';

export interface Patient {
    id?: string;
    patientId?: string;
    patientCode?: string; // Backend identifier
    title?: string;
    firstName: string;
    lastName: string;
    fullName?: string; // Combined name
    dob?: string;
    gender?: string;
    identityType?: string;
    identityNumber?: string;
    phoneNumber?: string;
    phone?: string;
    alternatePhone?: string;
    email?: string;
    emailVerified?: boolean;
    phoneVerified?: boolean;
    profilePhotoUrl?: string;
    address?: string;
    bloodGroup?: string;
    maritalStatus?: string;
    nationality?: string;
    contactPersonName?: string;
    contactPersonPhone?: string;
    emergencyContactName?: string;
    emergencyContactRelation?: string;
    emergencyContactPhone?: string;
    createdAt?: string | number;
    updatedAt?: string | number;
    branchCode?: string;
    [key: string]: unknown;
}

export interface DashboardStatistics {
    patientsRegisteredToday: number;
    newPatientsThisWeek: number;
    pendingVerifications: number;
    todayTrend: string;
}

export const getPatients = async (params?: Record<string, unknown>) => {
    // Backend search expects keyword, fullName, phone, identityNumber, email, etc.
    const response = await axiosInstance.get('/api/v1/patients', { params });
    // Spring Boot PageResponse structure contains 'content' array
    return response.data;
};

export const createPatient = async (data: Partial<Patient>) => {
    // Map frontend specific fields to backend PatientCreateRequest DTO
    const payload = {
        title: data.title || 'MR',
        fullName: `${data.firstName} ${data.lastName}`.trim(),
        dob: data.dob,
        gender: (data.gender || 'MALE').toUpperCase(),
        maritalStatus: data.maritalStatus,
        nationality: data.nationality,
        bloodGroup: data.bloodGroup ? data.bloodGroup.toUpperCase() : undefined,
        identityType: (data.identityType || 'NIC').toUpperCase(),
        identityNumber: data.identityNumber || 'PENDING',
        phone: (data.phoneNumber || data.phone || '').replace(/\s+/g, ''),
        email: data.email || undefined,
        homeNumber: data.alternatePhone ? data.alternatePhone.replace(/\s+/g, '') : undefined,
        address: data.address || 'N/A',
        branchCode: data.branchCode,
        contactPersonName: data.contactPersonName,
        contactPersonPhone: data.contactPersonPhone ? data.contactPersonPhone.replace(/\s+/g, '') : undefined
    };

    const response = await axiosInstance.post('/api/v1/patients', payload);
    return response.data;
};

export const getPatientById = async (id: string) => {
    // The backend uses patientCode (our 'id')
    const response = await axiosInstance.get(`/api/v1/patients/${id}`);

    // Reverse map the backend PatientResponse to our frontend Patient interface
    const p = response.data;
    const nameParts = p.fullName ? p.fullName.split(' ') : [];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    return {
        ...p,
        id: p.patientCode, // Make sure frontend 'id' matches backend 'patientCode'
        firstName,
        lastName,
        phoneNumber: p.phone,
        alternatePhone: p.homeNumber
    } as Patient;
};

export const updatePatient = async (id: string, data: Partial<Patient>) => {
    // Map frontend specific fields to backend PatientUpdateRequest DTO
    const payload = {
        title: data.title,
        fullName: `${data.firstName} ${data.lastName}`.trim(),
        dob: data.dob,
        gender: data.gender ? data.gender.toUpperCase() : undefined,
        maritalStatus: data.maritalStatus,
        nationality: data.nationality,
        bloodGroup: data.bloodGroup ? data.bloodGroup.toUpperCase() : undefined,
        identityType: data.identityType ? data.identityType.toUpperCase() : undefined,
        identityNumber: data.identityNumber,
        phone: (data.phoneNumber || data.phone || '').replace(/\s+/g, ''),
        email: data.email || undefined,
        homeNumber: data.alternatePhone ? data.alternatePhone.replace(/\s+/g, '') : undefined,
        address: data.address,
        branchCode: data.branchCode,
        contactPersonName: data.contactPersonName,
        contactPersonPhone: data.contactPersonPhone ? data.contactPersonPhone.replace(/\s+/g, '') : undefined
    };

    const response = await axiosInstance.put(`/api/v1/patients/${id}`, payload);

    // Reverse map just like getPatientById
    const p = response.data;
    const nameParts = p.fullName ? p.fullName.split(' ') : [];

    return {
        ...p,
        id: p.patientCode,
        firstName: nameParts[0] || '',
        lastName: nameParts.length > 1 ? nameParts.slice(1).join(' ') : '',
        phoneNumber: p.phone,
        alternatePhone: p.homeNumber
    } as Patient;
};

// Document API Endpoints
export const uploadPatientDocument = async (patientCode: string, documentType: string, file: File, description?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);
    if (description) {
        formData.append('description', description);
    }

    const response = await axiosInstance.post(`/api/v1/patients/${patientCode}/documents`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

export const getPatientDocuments = async (patientCode: string, params?: Record<string, unknown>) => {
    const response = await axiosInstance.get(`/api/v1/patients/${patientCode}/documents`, { params });
    return response.data;
};

export const downloadPatientDocument = async (patientCode: string, documentId: string) => {
    const response = await axiosInstance.get(`/api/v1/patients/${patientCode}/documents/${documentId}/download`);
    return response.data; // This returns the presigned URL string
};

export const deletePatientDocument = async (patientCode: string, documentId: string) => {
    await axiosInstance.delete(`/api/v1/patients/${patientCode}/documents/${documentId}`);
};

export const getDashboardStatistics = async (branchCode?: string) => {
    const params = branchCode ? { branchCode } : {};
    const response = await axiosInstance.get('/api/v1/patients/statistics', { params });
    return response.data as DashboardStatistics;
};

export const resendEmailVerification = async (patientCode: string) => {
    const response = await axiosInstance.post(`/api/v1/patients/${patientCode}/resend-verification`);
    return response.data;
};

export const sendPhoneOtp = async (patientCode: string) => {
    const response = await axiosInstance.post(`/api/v1/patients/${patientCode}/send-phone-otp`);
    return response.data;
};

export const verifyPhoneOtp = async (patientCode: string, otp: string) => {
    const response = await axiosInstance.post(`/api/v1/patients/${patientCode}/verify-phone-otp`, null, {
        params: { otp }
    });
    return response.data;
};

export const uploadProfilePhoto = async (patientCode: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post(`/api/v1/patients/${patientCode}/profile-photo`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data as string;
};

export const getProfilePhoto = async (patientCode: string) => {
    const response = await axiosInstance.get(`/api/v1/patients/${patientCode}/profile-photo`);
    return response.data as { url: string };
};

export interface NavItem {
    displayText: string;
    linkUrl: string;
}

export interface AppMetadata {
    currentBranchName: string;
    currentBranchCode: string;
    navItems: NavItem[];
}

export const getMetadata = async () => {
    const response = await axiosInstance.get('/api/v1/metadata');
    return response.data as AppMetadata;
};

// --- Audit Logs ---

export interface AuditLog {
    id: string;
    action: string;
    entityType: string;
    entityId?: string;
    patientCode?: string;
    performedBy: string;
    branchCode: string;
    ipAddress?: string;
    timestamp: string;
    details?: string;
}

export interface AuditLogPage {
    content: AuditLog[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    last: boolean;
}

export const getAuditLogs = async (params?: Record<string, unknown>) => {
    const response = await axiosInstance.get('/api/v1/audit-logs', { params });
    return response.data as AuditLogPage;
};

// --- Verification & Clinical Authorization ---

export interface TestResultParameter {
    parameterCode: string;
    parameterName: string;
    resultValue?: number | null;
    resultText?: string | null;
    unit?: string | null;
    referenceRangeLow?: number | null;
    referenceRangeHigh?: number | null;
    flag?: string | null;
}

export interface PreviousVisitSummary {
    resultId: string;
    sampleId: string;
    status?: string | null;
    visitedAt?: string | null;
    parameterCount?: number | null;
    abnormalCount?: number | null;
    criticalCount?: number | null;
}

export interface TestResultSummary {
    resultId: string;
    status?: string | null;
    patientName?: string | null;
    testType?: string | null;
    mltName?: string | null;
    qcStatus?: string | null;
    flag?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    technicianName?: string | null;
    pathologistName?: string | null;
    returnReason?: string | null;
}

export interface TestResultDetail {
    resultId: string;
    status?: string | null;
    patientName?: string | null;
    patientAge?: number | null;
    patientGender?: string | null;
    testType?: string | null;
    priority?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    mltName?: string | null;
    supervisorName?: string | null;
    technicianName?: string | null;
    pathologistName?: string | null;
    authorizedAt?: string | null;
    parameters: TestResultParameter[];
    previousVisits?: PreviousVisitSummary[] | null;
    clinicalNote?: string | null;
    mltNotes?: string | null;
    supervisorNote?: string | null;
}

export interface TestResultPage {
    content: TestResultSummary[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    last: boolean;
}

export interface VerificationPayload {
    resultId?: string;
    status?: string;
    mltNotes?: string;
    supervisorNote?: string;
}

export interface BulkVerificationPayload {
    resultIds: string[];
    status?: string;
    mltNotes?: string;
}

export interface BulkVerificationBatch {
    batchId: string;
    batchName: string;
    batchCode: string;
    department: string;
    totalResults: number;
    safeForApproval: number;
    exceptions: number;
    updatedAt?: string | null;
    resultIds: string[];
    reviewResultIds: string[];
}

export interface VerificationHistoryItem {
    resultId: string;
    actionType?: string | null;
    testName?: string | null;
    actionSummary?: string | null;
    performedBy?: string | null;
    actionAt?: string | null;
    notes?: string | null;
    updatedAt?: string | null;
}

export interface VerificationHistoryPage {
    content: VerificationHistoryItem[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    last: boolean;
}

export interface HistoryQueryParams {
    actionType?: string;
    search?: string;
}

export interface ClinicalAuthorizationPayload {
    resultId?: string;
    status?: string;
    clinicalNote?: string;
    signatureConfirmed?: boolean;
}

export interface ReturnToMltPayload {
    resultId?: string;
    status?: string;
    returnReason: string;
}

export const getPendingVerificationResults = async (page = 0, size = 10) => {
    const response = await axiosInstance.get('/api/v1/verification/pending', {
        params: { page, size }
    });
    return response.data as TestResultPage;
};

export const getVerificationResultDetails = async (resultId: string) => {
    const response = await axiosInstance.get(`/api/v1/verification/${resultId}`);
    return response.data as TestResultDetail;
};

export const approveTechnically = async (resultId: string, payload: VerificationPayload = {}) => {
    const response = await axiosInstance.post(`/api/v1/verification/${resultId}/verify`, payload);
    return response.data as TestResultDetail;
};

export const rejectTechnically = async (resultId: string, payload: VerificationPayload = {}) => {
    const response = await axiosInstance.post(`/api/v1/verification/${resultId}/reject`, payload);
    return response.data as TestResultDetail;
};

export const bulkApproveTechnically = async (payload: BulkVerificationPayload) => {
    const response = await axiosInstance.post('/api/v1/verification/bulk-verify', payload);
    return response.data as Record<string, string>;
};

export const getBulkVerificationWorklist = async () => {
    const response = await axiosInstance.get('/api/v1/verification/bulk/worklist');
    return response.data as BulkVerificationBatch[];
};

export const getVerificationHistory = async (
    page = 0,
    size = 10,
    filters: HistoryQueryParams = {}
) => {
    const response = await axiosInstance.get('/api/v1/verification/history', {
        params: {
            page,
            size,
            actionType: filters.actionType,
            search: filters.search
        }
    });
    return response.data as VerificationHistoryPage;
};

export const getPendingClinicalResults = async (page = 0, size = 10) => {
    const response = await axiosInstance.get('/api/v1/clinical/pending', {
        params: { page, size }
    });
    return response.data as TestResultPage;
};

export const getClinicalResultDetails = async (resultId: string) => {
    const response = await axiosInstance.get(`/api/v1/clinical/${resultId}`);
    return response.data as TestResultDetail;
};

export const getClinicalHistory = async (
    page = 0,
    size = 10,
    filters: HistoryQueryParams = {}
) => {
    const response = await axiosInstance.get('/api/v1/clinical/history', {
        params: {
            page,
            size,
            actionType: filters.actionType,
            search: filters.search
        }
    });
    return response.data as VerificationHistoryPage;
};

export const authorizeClinical = async (
    resultId: string,
    payload: ClinicalAuthorizationPayload = {}
) => {
    const response = await axiosInstance.post(`/api/v1/clinical/${resultId}/authorize`, payload);
    return response.data as TestResultDetail;
};

export const returnForRecheck = async (resultId: string, payload: ReturnToMltPayload) => {
    const response = await axiosInstance.post(`/api/v1/clinical/${resultId}/return`, payload);
    return response.data as TestResultDetail;
};
