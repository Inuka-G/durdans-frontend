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

// --- MLT & Reception ---

export type RejectionReason = 'HEMOLYZED' | 'INSUFFICIENT_VOLUME' | 'WRONG_CONTAINER' | 'CLOTTED' | 'CONTAMINATED' | 'UNLABELED' | 'OTHER';

export interface MltWorklistItem {
    sampleId: string;
    barcode: string;
    orderId: string;
    orderItemId: string;
    patientId: string;
    testName: string;
    priority: string;
    status: string;
    collectedAt: string | number;
}

export interface ResultParameter {
    parameterId: string;
    parameterName: string;
    result: string;
    unit: string;
    refLow: number;
    refHigh: number;
    flag: string;
}

export interface SampleResults {
    sampleId: string;
    barcode: string;
    orderId: string;
    orderItemId: string;
    patientName: string;
    testName: string;
    status: string;
    results: ResultParameter[];
    mltNotes: string;
}

export interface ResultItemRequest {
    parameterId: string;
    result: string;
    unit?: string;
    flag?: string;
}

export interface SubmitResultsRequest {
    sampleId: string;
    results: ResultItemRequest[];
    mltNotes?: string;
}

export interface SampleRejectRequest {
    rejectionReason: RejectionReason;
    rejectionNotes?: string;
}

export interface VerificationPendingItem {
    sampleId: string;
    barcode: string;
    orderId: string;
    patientId: string;
    patientName: string;
    testName: string;
    priority: string;
    status: string;
    flag: string | null;
    mltName: string | null;
    submittedAt: string | number | null;
}

export const getMltWorklist = async () => {
    const response = await axiosInstance.get('/api/v1/mlt/worklist');
    return response.data as MltWorklistItem[];
};

export const getSampleResults = async (id: string) => {
    const response = await axiosInstance.get(`/api/v1/mlt/samples/${id}/results`);
    return response.data as SampleResults;
};

export const submitResults = async (id: string, payload: SubmitResultsRequest) => {
    await axiosInstance.post(`/api/v1/mlt/samples/${id}/results`, payload);
};

export const saveDraftResults = async (id: string, payload: SubmitResultsRequest) => {
    await axiosInstance.post(`/api/v1/mlt/samples/${id}/results/draft`, payload);
};

export const getReceptionSamples = async () => {
    const response = await axiosInstance.get('/api/v1/reception/samples');
    return response.data as MltWorklistItem[];
};

export const acceptSample = async (id: string) => {
    await axiosInstance.post(`/api/v1/reception/samples/${id}/accept`);
};

export const rejectSample = async (id: string, payload: SampleRejectRequest) => {
    await axiosInstance.post(`/api/v1/reception/samples/${id}/reject`, payload);
};

export const getVerificationPendingSamples = async () => {
    const response = await axiosInstance.get('/api/v1/verification/pending');
    return response.data as VerificationPendingItem[];
};
