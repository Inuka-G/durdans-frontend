"use client";
import { usePatient } from "../../PatientProvider";

export default function PatientReportsTab() {
    const { patient } = usePatient();

    if (!patient) return null;

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <span className="material-icons text-primary text-xl">description</span>
                    Laboratory Reports
                </h3>
                <div className="flex gap-2">
                    <button className="border border-slate-200 bg-white text-slate-600 px-3 py-2 rounded text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 transition-colors">
                        <span className="material-icons text-sm">filter_list</span>
                        Filter
                    </button>
                    <button className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded text-sm font-semibold flex items-center gap-2 transition-colors">
                        <span className="material-icons text-sm">download</span>
                        Bulk Download
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
                            <th className="px-6 py-4 border-b border-slate-100">Report ID</th>
                            <th className="px-6 py-4 border-b border-slate-100">Test / Panel Name</th>
                            <th className="px-6 py-4 border-b border-slate-100">Order ID</th>
                            <th className="px-6 py-4 border-b border-slate-100">Report Date</th>
                            <th className="px-6 py-4 border-b border-slate-100 text-center">Report Status</th>
                            <th className="px-6 py-4 border-b border-slate-100 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {/* Mock Data based on HTML template */}
                        <tr className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-primary text-sm whitespace-nowrap">REP-2023-5001</td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">FBC, HbA1c</td>
                            <td className="px-6 py-4 text-sm text-slate-500">ORD-2023-1001</td>
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">24 Oct 2023, 04:30 PM</td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-green-50 text-green-600 border-green-100">Delivered</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3">
                                    <button className="text-slate-400 hover:text-primary transition-colors" title="View Report">
                                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                                    </button>
                                    <button className="text-slate-400 hover:text-primary transition-colors" title="Download PDF">
                                        <span className="material-symbols-outlined text-[20px]">file_download</span>
                                    </button>
                                </div>
                            </td>
                        </tr>
                        <tr className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-primary text-sm whitespace-nowrap">REP-2023-5005</td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">Lipid Profile</td>
                            <td className="px-6 py-4 text-sm text-slate-500">ORD-2023-1001</td>
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">24 Oct 2023, 05:15 PM</td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-blue-50 text-blue-600 border-blue-100">Authorized</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3">
                                    <button className="text-slate-400 hover:text-primary transition-colors" title="View Report">
                                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                                    </button>
                                    <button className="text-slate-400 hover:text-primary transition-colors" title="Download PDF">
                                        <span className="material-symbols-outlined text-[20px]">file_download</span>
                                    </button>
                                </div>
                            </td>
                        </tr>
                        <tr className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-primary text-sm whitespace-nowrap">REP-2023-5102</td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">Dengue NS1 Antigen</td>
                            <td className="px-6 py-4 text-sm text-slate-500">ORD-2023-1005</td>
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">Today, 11:20 AM</td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-amber-50 text-amber-600 border-amber-100">Pending</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3">
                                    <button className="text-slate-300 cursor-not-allowed" disabled title="View Report">
                                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                                    </button>
                                    <button className="text-slate-300 cursor-not-allowed" disabled title="Download PDF">
                                        <span className="material-symbols-outlined text-[20px]">file_download</span>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-500">Showing 3 of 8 reports</p>
                <div className="flex gap-2">
                    <button className="px-3 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50" disabled>Previous</button>
                    <button className="px-3 py-1 text-xs bg-primary text-white rounded hover:bg-primary/90">1</button>
                    <button className="px-3 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50">2</button>
                    <button className="px-3 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50">Next</button>
                </div>
            </div>
        </div>
    );
}
