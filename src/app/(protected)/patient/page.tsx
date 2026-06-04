"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Patient, getPatients } from "@/lib/api";

export default function PatientDashboard() {
    const [patient, setPatient] = useState<Patient | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // For demonstration, fetch the first patient to act as the "logged in" patient
        const fetchPatient = async () => {
            try {
                const data = await getPatients();
                const patientsList = Array.isArray(data) ? data : data.content || [];
                if (patientsList.length > 0) {
                    setPatient(patientsList[0]);
                }
            } catch (error) {
                console.error("Failed to load patient profile", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPatient();
    }, []);

    const getAge = (dobString?: string) => {
        if (!dobString) return "N/A";
        const dob = new Date(dobString);
        if (isNaN(dob.getTime())) return "N/A";
        const diff = Date.now() - dob.getTime();
        const ageDate = new Date(diff);
        return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <span className="material-icons animate-spin text-primary text-4xl">sync</span>
            </div>
        );
    }

    if (!patient) {
        return (
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center">
                <span className="material-icons text-4xl text-slate-300 mb-2">person_off</span>
                <h2 className="text-lg font-bold text-slate-800">Profile Not Found</h2>
                <p className="text-slate-500 text-sm mt-1">We couldn't load your patient profile.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Welcome, {patient.firstName || patient.fullName?.split(' ')[0]}!</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage your health profile and access your medical records.</p>
                </div>
                <Link
                    href="/patient/edit"
                    className="flex items-center gap-2 bg-white border border-slate-200 hover:border-primary/50 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-semibold text-sm transition-all shadow-sm"
                >
                    <span className="material-icons text-sm text-primary">edit</span>
                    Edit Profile
                </Link>
            </div>

            {/* Profile Header Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
                <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-primary/10 rounded-full flex items-center justify-center border-4 border-white shadow-md flex-shrink-0">
                        {patient.profilePhotoUrl ? (
                            <img
                                src={patient.profilePhotoUrl}
                                alt="Profile"
                                className="w-full h-full rounded-full object-cover"
                            />
                        ) : (
                            <span className="text-2xl font-bold text-primary">
                                {patient.fullName?.split(" ").map(n => n[0]).join("").slice(0, 2) || "P"}
                            </span>
                        )}
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">{patient.fullName}</h2>
                            <span className="px-2.5 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase rounded-full tracking-wider">
                                Active Patient
                            </span>
                        </div>
                        <p className="text-slate-500 font-medium text-sm mb-4">Patient ID: <span className="font-bold text-primary">{patient.patientCode || patient.id}</span></p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-4 pt-4 border-t border-slate-100">
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Age / DOB</p>
                                <p className="text-sm font-semibold text-slate-800">{getAge(patient.dob)} Years ({patient.dob || "N/A"})</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Gender</p>
                                <p className="text-sm font-semibold text-slate-800 capitalize">{patient.gender || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Blood Group</p>
                                <p className="text-sm font-bold text-red-500">{patient.bloodGroup || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nationality</p>
                                <p className="text-sm font-semibold text-slate-800">{patient.nationality || "N/A"}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact & Additional Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contact Information */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                            <span className="material-icons text-primary text-lg">contact_phone</span>
                            Contact Information
                        </h3>
                    </div>
                    <div className="p-5 flex-1 space-y-4">
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Primary Phone</p>
                            <p className="text-sm font-semibold text-slate-900">{patient.phoneNumber || patient.phone || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</p>
                            <p className="text-sm font-semibold text-slate-900 break-all">{patient.email || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Residential Address</p>
                            <p className="text-sm font-semibold text-slate-900">{patient.address || "N/A"}</p>
                        </div>
                    </div>
                </div>

                {/* Emergency Contact */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                            <span className="material-icons text-rose-500 text-lg">health_and_safety</span>
                            Emergency Contact
                        </h3>
                    </div>
                    <div className="p-5 flex-1 space-y-4">
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Person</p>
                            <p className="text-sm font-semibold text-slate-900">{patient.contactPersonName || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Number</p>
                            <p className="text-sm font-semibold text-slate-900">{patient.contactPersonPhone || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Relationship</p>
                            <p className="text-sm font-semibold text-slate-900">N/A</p>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
                <Link href="/patient/reports" className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <span className="material-icons">science</span>
                    </div>
                    <div>
                        <h4 className="font-bold text-emerald-900">Lab Reports</h4>
                        <p className="text-xs text-emerald-700 mt-0.5">View your latest test results</p>
                    </div>
                </Link>
                <Link href="/patient/history" className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow group">
                    <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <span className="material-icons">history</span>
                    </div>
                    <div>
                        <h4 className="font-bold text-amber-900">Medical History</h4>
                        <p className="text-xs text-amber-700 mt-0.5">View your past appointments</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}
