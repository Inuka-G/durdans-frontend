"use client";
import { usePatient } from "../../PatientProvider";

export default function PatientOrdersTab() {
    const { patient } = usePatient();

    if (!patient) return null;

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <span className="material-icons text-primary text-xl">list_alt</span>
                    Test Orders History
                </h3>
                <button className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded text-sm font-semibold flex items-center gap-2 transition-colors">
                    <span className="material-icons text-sm">add</span>
                    Create New Order
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
                            <th className="px-6 py-4 border-b border-slate-100">Order ID</th>
                            <th className="px-6 py-4 border-b border-slate-100">Order Date</th>
                            <th className="px-6 py-4 border-b border-slate-100">Tests / Panels Summary</th>
                            <th className="px-6 py-4 border-b border-slate-100 text-center">Order Status</th>
                            <th className="px-6 py-4 border-b border-slate-100 text-center">Payment Status</th>
                            <th className="px-6 py-4 border-b border-slate-100 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {/* Mock Data based on HTML template */}
                        <tr className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-primary text-sm whitespace-nowrap">ORD-2023-1001</td>
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">24 Oct 2023, 09:15 AM</td>
                            <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-1">
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] border border-slate-200">FBC</span>
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] border border-slate-200">Lipid Profile</span>
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] border border-slate-200">HbA1c</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-blue-50 text-blue-600 border-blue-100">Completed</span>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-green-50 text-green-600 border-green-100">PAID</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <a className="text-primary hover:text-primary/80 text-sm font-bold flex items-center justify-end gap-1" href="#">
                                    View Order <span className="material-icons text-sm">open_in_new</span>
                                </a>
                            </td>
                        </tr>
                        <tr className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-primary text-sm whitespace-nowrap">ORD-2023-1002</td>
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">25 Oct 2023, 10:30 AM</td>
                            <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-1">
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] border border-slate-200">Urine Full Report</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-amber-50 text-amber-600 border-amber-100">Sample Collected</span>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-slate-50 text-slate-600 border-slate-100">DUE</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <a className="text-primary hover:text-primary/80 text-sm font-bold flex items-center justify-end gap-1" href="#">
                                    View Order <span className="material-icons text-sm">open_in_new</span>
                                </a>
                            </td>
                        </tr>
                        <tr className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-semibold text-primary text-sm whitespace-nowrap">ORD-2023-1005</td>
                            <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">Today, 08:45 AM</td>
                            <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-1">
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] border border-slate-200">ESR</span>
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] border border-slate-200">Dengue NS1 Antigen</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-indigo-50 text-indigo-600 border-indigo-100">Created</span>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded tracking-wider border bg-orange-50 text-orange-600 border-orange-100">PARTIAL</span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <a className="text-primary hover:text-primary/80 text-sm font-bold flex items-center justify-end gap-1" href="#">
                                    View Order <span className="material-icons text-sm">open_in_new</span>
                                </a>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-500">Showing 3 of 12 orders</p>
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
