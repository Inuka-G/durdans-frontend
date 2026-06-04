'use client';

import { useState, useMemo } from 'react';
import { MOCK_SUPPLIES } from '@/constants/sample-lifecycle';

const CATEGORIES = ['All Categories', 'Collection Tubes', 'PPE', 'Consumables', 'Needles'];

function getStockStatus(current: number, min: number) {
    if (current <= 0) return { label: 'OUT OF STOCK', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' };
    if (current < min) return { label: 'LOW STOCK', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' };
    return { label: 'IN STOCK', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' };
}

export default function SuppliesPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All Categories');

    const filtered = useMemo(() => {
        return MOCK_SUPPLIES.filter((s) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || s.name.toLowerCase().includes(q);
            const matchesCategory = categoryFilter === 'All Categories' || s.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });
    }, [searchQuery, categoryFilter]);

    const lowStockCount = MOCK_SUPPLIES.filter(s => s.currentStock < s.minStock).length;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Supplies Inventory</h1>
                    <p className="text-sm text-slate-500 mt-1">Track collection supplies and reorder when stock is low.</p>
                </div>
                {lowStockCount > 0 && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl">
                        <span className="material-icons text-lg text-amber-600">warning</span>
                        <span className="text-sm font-semibold text-amber-700">{lowStockCount} item(s) low stock</span>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative flex-1">
                        <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                        <input type="text" placeholder="Search supplies..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>
                    <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            {/* Supply Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.length === 0 ? (
                    <div className="col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center text-slate-400">No supplies found.</div>
                ) : filtered.map((supply) => {
                    const status = getStockStatus(supply.currentStock, supply.minStock);
                    const pct = Math.min(100, Math.round((supply.currentStock / supply.maxStock) * 100));
                    return (
                        <div key={supply.id} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    {supply.tubeColor && <div className={`w-4 h-4 rounded-full ${supply.tubeColor} border border-white shadow-sm`} />}
                                    <div>
                                        <p className="font-semibold text-slate-700">{supply.name}</p>
                                        <p className="text-xs text-slate-400">{supply.category}</p>
                                    </div>
                                </div>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold ${status.color}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />{status.label}
                                </span>
                            </div>

                            {/* Stock Bar */}
                            <div className="mb-3">
                                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                    <span>{supply.currentStock} / {supply.maxStock} {supply.unit}</span>
                                    <span>{pct}%</span>
                                </div>
                                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full transition-all ${pct < 20 ? 'bg-red-500' : pct < 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                                </div>
                            </div>

                            <div className="flex items-center justify-between text-xs text-slate-400">
                                <span>Min: {supply.minStock}</span>
                                <span>Exp: {supply.expiryDate}</span>
                            </div>

                            {supply.currentStock < supply.minStock && (
                                <button onClick={() => alert(`Reorder ${supply.name}`)} className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-50 text-amber-700 text-xs font-bold rounded-xl border border-amber-200 hover:bg-amber-100 transition-colors">
                                    <span className="material-icons text-sm">shopping_cart</span>Reorder
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
