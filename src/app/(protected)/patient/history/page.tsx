"use client";

export default function PatientHistoryPage() {
    const historyEvents = [
        {
            id: 1,
            date: "Today, 10:30 AM",
            title: "Laboratory Order Placed",
            description: "An order for Dengue NS1 Antigen test was placed.",
            icon: "science",
            iconBg: "bg-blue-100",
            iconColor: "text-blue-600",
        },
        {
            id: 2,
            date: "Yesterday, 02:15 PM",
            title: "Profile Updated",
            description: "You successfully updated your contact number and address.",
            icon: "manage_accounts",
            iconBg: "bg-emerald-100",
            iconColor: "text-emerald-600",
        },
        {
            id: 3,
            date: "24 Oct 2023, 04:30 PM",
            title: "Report Delivered",
            description: "The results for Full Blood Count (FBC) were finalized and delivered.",
            icon: "description",
            iconBg: "bg-violet-100",
            iconColor: "text-violet-600",
        },
        {
            id: 4,
            date: "22 Oct 2023, 09:00 AM",
            title: "Appointment Completed",
            description: "Consultation with Dr. A. Perera (Cardiology).",
            icon: "event_available",
            iconBg: "bg-amber-100",
            iconColor: "text-amber-600",
        },
        {
            id: 5,
            date: "15 Oct 2023, 11:45 AM",
            title: "Registration",
            description: "Patient profile was successfully registered in the Durdans system.",
            icon: "how_to_reg",
            iconBg: "bg-teal-100",
            iconColor: "text-teal-600",
        }
    ];

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Medical History</h1>
                    <p className="text-sm text-slate-500 mt-1">A timeline of your past activities and appointments.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-semibold text-slate-700 transition-colors shadow-sm">
                    <span className="material-icons text-sm">print</span>
                    Print Summary
                </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8">
                <div className="relative border-l-2 border-slate-100 ml-4 md:ml-6 space-y-8 pb-4">
                    {historyEvents.map((event, index) => (
                        <div key={event.id} className="relative pl-8 md:pl-10 group">
                            {/* Timeline Dot */}
                            <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full ${event.iconBg} ${event.iconColor} flex items-center justify-center border-4 border-white shadow-sm group-hover:scale-110 transition-transform`}>
                                <span className="material-icons text-[14px]">{event.icon}</span>
                            </div>

                            {/* Content */}
                            <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 hover:border-slate-200 transition-colors">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                                    {event.date}
                                </span>
                                <h3 className="text-sm font-bold text-slate-900 mb-1">{event.title}</h3>
                                <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                    {event.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 text-center">
                    <button className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-bold rounded-lg transition-colors">
                        Load More History
                    </button>
                </div>
            </div>
        </div>
    );
}
