"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import CreateUserModal from "@/components/branch/CreateUserModal";
import ViewEditUserModal from "@/components/branch/ViewEditUserModal";

interface BranchUser {
    id: string;
    initials: string;
    bgColor: string;
    textColor: string;
    fullName: string;
    email: string;
    roles: string[];
    status: "ACTIVE" | "DISABLED";
    lastLogin: string;
}

const initialMockUsers: BranchUser[] = [
    {
        id: "USR-00124",
        initials: "NK",
        bgColor: "bg-blue-100",
        textColor: "text-blue-600",
        fullName: "Nimal Kuruppu",
        email: "nimal.k@durdans.com",
        roles: ["Senior Pathologist", "Branch Head"],
        status: "ACTIVE",
        lastLogin: "Today, 09:45 AM"
    },
    {
        id: "USR-00125",
        initials: "SP",
        bgColor: "bg-slate-100",
        textColor: "text-slate-600",
        fullName: "Sunil Perera",
        email: "s.perera@durdans.com",
        roles: ["Lab Technician"],
        status: "ACTIVE",
        lastLogin: "Yesterday, 05:22 PM"
    },
    {
        id: "USR-00128",
        initials: "MA",
        bgColor: "bg-red-100",
        textColor: "text-red-600",
        fullName: "Mala Abeysekara",
        email: "mala.a@durdans.com",
        roles: ["Data Entry Clerk"],
        status: "DISABLED",
        lastLogin: "2 weeks ago"
    },
    {
        id: "USR-00130",
        initials: "KD",
        bgColor: "bg-purple-100",
        textColor: "text-purple-600",
        fullName: "Kasun Dissanayake",
        email: "kasun.d@durdans.com",
        roles: ["Receptionist"],
        status: "ACTIVE",
        lastLogin: "10 mins ago"
    }
];

export default function BranchUserManagementPage() {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Modal states for View/Edit
    const [viewEditModalConfig, setViewEditModalConfig] = useState<{
        isOpen: boolean;
        mode: 'view' | 'edit';
        user: BranchUser | null;
    }>({
        isOpen: false,
        mode: 'view',
        user: null
    });

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRoleFilter, setSelectedRoleFilter] = useState("All Roles");
    const [selectedStatusFilter, setSelectedStatusFilter] = useState("All Status");

    const [users, setUsers] = useState<BranchUser[]>(initialMockUsers);

    // Filter users based on search query and dropdowns
    const filteredUsers = users.filter(user => {
        const query = searchQuery.toLowerCase();
        const matchesQuery = user.fullName.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            user.id.toLowerCase().includes(query);

        const matchesRole = selectedRoleFilter === "All Roles" || user.roles.some(r => r.includes(selectedRoleFilter) || selectedRoleFilter.includes(r));
        const matchesStatus = selectedStatusFilter === "All Status" ||
            (selectedStatusFilter === "Active" && user.status === "ACTIVE") ||
            (selectedStatusFilter === "Disabled" && user.status === "DISABLED");

        return matchesQuery && matchesRole && matchesStatus;
    });

    // Action Handlers
    const handleResetPassword = (user: BranchUser) => {
        toast.success(`Password reset link sent to ${user.email}`);
    };

    const handleToggleStatus = (userId: string) => {
        setUsers(users.map(u => {
            if (u.id === userId) {
                return { ...u, status: u.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' };
            }
            return u;
        }));
    };

    const handleViewUser = (user: BranchUser) => {
        setViewEditModalConfig({ isOpen: true, mode: 'view', user });
    };

    const handleEditUser = (user: BranchUser) => {
        setViewEditModalConfig({ isOpen: true, mode: 'edit', user });
    };

    const handleSaveUser = (updatedUserData: any) => {
        setUsers(users.map(u => u.id === updatedUserData.id ? { ...u, ...updatedUserData } : u));
    };

    return (
        <div className="w-full bg-[#f8fafc] min-h-[calc(100vh-76px)] p-8 font-sans">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0f172a] tracking-tight">User Management – Colombo Branch</h1>
                    <p className="text-[13px] font-medium text-[#64748b] mt-1">Manage and monitor branch administrative and medical staff accounts.</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center gap-2 bg-[#1277E1] hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold transition-colors shadow-sm active:scale-95"
                >
                    <span className="material-icons text-[18px]">person_add</span>
                    Create New User
                </button>
            </div>

            {/* Controls Bar */}
            <div className="bg-white border text-sm border-[#ecf0f6] shadow-[0_1px_2px_0_rgba(0,0,0,0.02)] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

                {/* Search */}
                <div className="relative flex-1 max-w-[600px]">
                    <span className="material-icons text-[18px] absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]">search</span>
                    <input
                        type="text"
                        placeholder="Search by name, email or user ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-[#f8fafc] border border-[#ecf0f6] text-[#0f172a] font-semibold py-2.5 pl-11 pr-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1277E1]/20 focus:border-[#1277E1] transition-all w-full placeholder:text-[#94a3b8] placeholder:font-medium text-[13px]"
                    />
                </div>

                <div className="flex items-center gap-3">
                    {/* Role Filter */}
                    <div className="relative w-[160px]">
                        <select
                            value={selectedRoleFilter}
                            onChange={(e) => setSelectedRoleFilter(e.target.value)}
                            className="w-full appearance-none bg-white border border-[#ecf0f6] text-[#475569] font-bold py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1277E1]/20 focus:border-[#1277E1] transition-all cursor-pointer text-[13px]"
                        >
                            <option value="All Roles">All Roles</option>
                            <option value="Pathologist">Pathologist</option>
                            <option value="Lab Technician">Lab Technician</option>
                            <option value="Receptionist">Receptionist</option>
                            <option value="Clerk">Clerk</option>
                        </select>
                        <span className="material-icons absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] pointer-events-none text-lg">expand_more</span>
                    </div>

                    {/* Status Filter */}
                    <div className="relative w-[140px]">
                        <select
                            value={selectedStatusFilter}
                            onChange={(e) => setSelectedStatusFilter(e.target.value)}
                            className="w-full appearance-none bg-white border border-[#ecf0f6] text-[#475569] font-bold py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1277E1]/20 focus:border-[#1277E1] transition-all cursor-pointer text-[13px]"
                        >
                            <option value="All Status">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Disabled">Disabled</option>
                        </select>
                        <span className="material-icons absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] pointer-events-none text-lg">expand_more</span>
                    </div>

                    <button className="bg-white border border-[#ecf0f6] text-[#64748b] hover:text-[#0f172a] hover:bg-[#f8fafc] w-10 h-10 rounded-xl flex items-center justify-center transition-colors">
                        <span className="material-icons text-[20px]">filter_list</span>
                    </button>
                </div>
            </div>

            {/* Data Table Container */}
            <div className="bg-white border border-[#ecf0f6] shadow-[0_1px_2px_0_rgba(0,0,0,0.02)] rounded-2xl overflow-hidden flex-1 flex flex-col">
                <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse min-w-[900px]">
                        <thead>
                            <tr className="border-b border-[#ecf0f6] bg-[#f8fafc]">
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest w-[12%]">User ID</th>
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest w-[25%]">Full Name</th>
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest w-[20%]">Email</th>
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest flex-1">Assigned Roles</th>
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest text-center w-[10%]">Status</th>
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest w-[15%]">Last Login</th>
                                <th className="py-4 px-6 text-[11px] font-extrabold text-[#94a3b8] uppercase tracking-widest text-right w-[10%]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f8fafc]">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-[#f8fafc]/50 transition-colors group">
                                        <td className="py-4 px-6">
                                            <span className="text-[13px] font-bold text-[#64748b]">{user.id}</span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full ${user.bgColor} ${user.textColor} flex items-center justify-center text-[10px] font-extrabold`}>
                                                    {user.initials}
                                                </div>
                                                <span className="text-[14px] font-extrabold text-[#0f172a]">{user.fullName}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="text-[13px] font-medium text-[#64748b]">{user.email}</span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex flex-col gap-1.5 items-start">
                                                {user.roles.map(role => (
                                                    <span key={role} className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#eff6ff] text-[#1277E1]">
                                                        {role}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <div className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f8fafc] border ${user.status === 'ACTIVE'
                                                ? 'border-[#86efac]/30'
                                                : 'border-[#fca5a5]/30'
                                                }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' ? 'bg-[#22c55e]' : 'bg-[#ef4444]'}`}></div>
                                                <span className={`text-[10px] font-extrabold uppercase tracking-widest ${user.status === 'ACTIVE' ? 'text-[#16a34a]' : 'text-[#dc2626]'
                                                    }`}>
                                                    {user.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="text-[13px] font-medium text-[#64748b]">{user.lastLogin}</span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex items-center justify-end gap-2 text-[#94a3b8]">
                                                <button onClick={() => handleViewUser(user)} className="hover:text-[#1277E1] transition-colors p-1" title="View User">
                                                    <span className="material-icons text-[18px]">visibility</span>
                                                </button>
                                                <button onClick={() => handleEditUser(user)} className="hover:text-[#1277E1] transition-colors p-1" title="Edit User">
                                                    <span className="material-icons text-[18px]">edit</span>
                                                </button>
                                                {user.status === 'ACTIVE' ? (
                                                    <button onClick={() => handleToggleStatus(user.id)} className="hover:text-[#ef4444] transition-colors p-1" title="Disable User">
                                                        <span className="material-icons text-[18px]">block</span>
                                                    </button>
                                                ) : (
                                                    <button onClick={() => handleToggleStatus(user.id)} className="text-[#1277E1] hover:text-[#1e40af] bg-blue-50 rounded p-1 transition-colors" title="Enable User">
                                                        <span className="material-icons text-[18px]">check_circle</span>
                                                    </button>
                                                )}
                                                <button onClick={() => handleResetPassword(user)} className="hover:text-[#f59e0b] transition-colors p-1" title="Reset Password">
                                                    <span className="material-icons text-[18px]">lock_reset</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-[#64748b] font-medium text-[13px]">
                                        No users found matching "{searchQuery}"
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-[#ecf0f6] flex items-center justify-between text-[13px]">
                    <span className="text-[#64748b] font-medium">Showing {filteredUsers.length > 0 ? 1 : 0} to {filteredUsers.length} of {users.length} results</span>
                    <div className="flex items-center gap-1 font-bold">
                        <button className="px-3 py-1.5 text-[#94a3b8] hover:text-[#0f172a] transition-colors disabled:opacity-50">Previous</button>
                        <button className="w-8 h-8 flex items-center justify-center bg-[#1277E1] text-white rounded-lg">1</button>
                        <button className="w-8 h-8 flex items-center justify-center text-[#475569] hover:bg-[#f8fafc] rounded-lg transition-colors">2</button>
                        <button className="w-8 h-8 flex items-center justify-center text-[#475569] hover:bg-[#f8fafc] rounded-lg transition-colors">3</button>
                        <button className="px-3 py-1.5 text-[#475569] hover:text-[#0f172a] transition-colors">Next</button>
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <CreateUserModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />

            {/* View/Edit Modal */}
            <ViewEditUserModal
                isOpen={viewEditModalConfig.isOpen}
                onClose={() => setViewEditModalConfig({ ...viewEditModalConfig, isOpen: false })}
                mode={viewEditModalConfig.mode}
                userData={viewEditModalConfig.user}
                onSave={handleSaveUser}
            />

        </div>
    );
}
