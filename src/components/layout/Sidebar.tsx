import Link from"next/link";

export default function Sidebar() {
 return (
 <aside className="w-64 bg-slate-50 border-r border-slate-200 fixed h-[calc(100vh-64px)] overflow-y-auto hidden lg:block">
 <div className="p-6">
 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Patient Module</p>
 <nav className="space-y-1">
 <Link href="/dashboard"className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary font-semibold">
 <span className="material-icons text-xl">dashboard</span>
 <span className="text-sm">Patient Dashboard</span>
 </Link>
 <Link href="/patients/new"className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-200 :bg-slate-800 transition-colors">
 <span className="material-icons text-xl">person_add</span>
 <span className="text-sm">Register Patient</span>
 </Link>
 <Link href="/patients"className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-200 :bg-slate-800 transition-colors">
 <span className="material-icons text-xl">search</span>
 <span className="text-sm">Search Patients</span>
 </Link>
 </nav>
 <div className="mt-10">
 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Links</p>
 <nav className="space-y-1">
 <Link href="/appointments"className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-primary">
 <span className="material-icons text-sm">schedule</span>
 <span className="text-sm font-medium">Daily Appointments</span>
 </Link>
 <Link href="/audit"className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-primary">
 <span className="material-icons text-sm">history</span>
 <span className="text-sm font-medium">Audit Logs</span>
 </Link>
 </nav>
 </div>
 </div>
 </aside>
 );
}
