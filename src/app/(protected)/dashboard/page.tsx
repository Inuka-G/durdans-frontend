"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPatients, Patient, getDashboardStatistics, DashboardStatistics, getMetadata } from "@/lib/api";

export default function DashboardPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [stats, setStats] = useState<DashboardStatistics | null>(null);
    const [branchName, setBranchName] = useState<string>("Loading...");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const [patientsData, statsData, metadata] = await Promise.all([
                    getPatients(),
                    getDashboardStatistics(),
                    getMetadata()
                ]);
                setPatients(Array.isArray(patientsData) ? patientsData : patientsData.content || []);
                setStats(statsData);
                setBranchName(metadata.currentBranchName);
            } catch (error) {
                console.error("Failed to load dashboard data", error);
                setBranchName("Durdans Branch"); // Fallback
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 font-outfit">{branchName} Patient Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Overview of today&apos;s registration activities and patient flow.</p>
                </div>
                <Link
                    href="/patients/new"
                    className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-semibold transition-all shadow-lg shadow-primary/20"
                >
                    <span className="material-icons text-lg">person_add_alt_1</span>
                    <span>Register New Patient</span>
                </Link>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                            <span className="material-icons">how_to_reg</span>
                        </div>
                        <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">+12% vs yesterday</span>
                    </div>
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">Patients Registered Today</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.patientsRegisteredToday ?? '--'}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
                            <span className="material-icons">groups</span>
                        </div>
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">Stable</span>
                    </div>
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">New Patients This Week</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.newPatientsThisWeek ?? '--'}</p>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                    <div className="absolute top-0 right-0 w-1.5 h-full bg-orange-400"></div>
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2.5 bg-orange-50 rounded-xl text-orange-500">
                            <span className="material-icons">pending_actions</span>
                        </div>
                        <button className="text-[10px] font-bold text-primary hover:underline uppercase tracking-wider">Review All</button>
                    </div>
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">Pending Verifications</h3>
                    <p className="text-3xl font-bold text-orange-500 mt-1">{stats ? String(stats.pendingVerifications).padStart(2, '0') : '--'}</p>
                </div>
            </div>

            {/* Recent Patients Table Section */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <span className="material-icons text-primary text-xl">recent_actors</span>
                        Recent Patients
                    </h2>
                    <div className="flex gap-2">
                        <button className="p-2 hover:bg-white rounded-lg text-slate-400 border border-transparent hover:border-slate-200 transition-all">
                            <span className="material-icons text-xl">filter_list</span>
                        </button>
                        <button className="p-2 hover:bg-white rounded-lg text-slate-400 border border-transparent hover:border-slate-200 transition-all">
                            <span className="material-icons text-xl">download</span>
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 border-b border-slate-100">Patient Details</th>
                                <th className="px-6 py-4 border-b border-slate-100 hidden md:table-cell">Reg. Date & Time</th>
                                <th className="px-6 py-4 border-b border-slate-100">Status</th>
                                <th className="px-6 py-4 border-b border-slate-100 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <span className="material-icons animate-spin text-primary">sync</span>
                                            <span className="text-sm font-medium">Loading patients...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : patients.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <span className="material-icons text-4xl text-slate-200">person_off</span>
                                            <span className="text-sm font-medium">No recent patients found.</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                patients.slice(0, 5).map((patient) => (
                                    <tr key={patient.patientCode || patient.id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold border border-primary/20 group-hover:bg-primary group-hover:text-white transition-colors uppercase">
                                                    {patient.fullName ? patient.fullName.split(' ').map(n => n[0]).join('').slice(0, 2) : 'P'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{patient.fullName || 'Unnamed Patient'}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[10px] font-medium text-slate-400 font-mono tracking-tighter">{patient.patientCode || patient.id}</span>
                                                        <span className="text-slate-300">|</span>
                                                        <span className="text-[11px] text-slate-500">{patient.phone || patient.phoneNumber || 'No Phone'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 hidden md:table-cell font-medium">
                                            {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString(undefined, {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            }) : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full tracking-wider border ${patient.emailVerified ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-50 text-slate-500 border-slate-100'
                                                }`}>
                                                {patient.emailVerified ? 'Verified' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                href={`/patients/${patient.patientCode || patient.id}`}
                                                className="inline-flex items-center gap-1.5 text-primary text-xs font-bold hover:gap-2 transition-all group-hover:bg-primary/5 px-3 py-1.5 rounded-lg"
                                            >
                                                View Profile
                                                <span className="material-icons text-sm">arrow_forward</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500 bg-slate-50/30">
                    <span>Showing {patients.slice(0, 5).length} of {patients.length} total patients</span>
                    <div className="flex gap-2">
                        <button className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent transition-all" disabled>Previous</button>
                        <button className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-white hover:shadow-sm transition-all">Next</button>
                    </div>
                </div>
            </div>

            {/* Footer / Support */}
            <div className="mt-8 flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-6">
                <p>© 2023 Durdans Hospital. All Rights Reserved. Patient Management Module v2.4.1</p>
                <div className="flex gap-4">
                    <a className="hover:text-primary transition-colors" href="#">Help Center</a>
                    <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
                    <a className="hover:text-primary transition-colors" href="#">Report Issue</a>
                </div>
            </div>
        </div>
    );
}