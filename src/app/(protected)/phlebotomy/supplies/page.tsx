'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Supply } from '@/types/sample-lifecycle';
import { createSupply, getSupplies } from '@/lib/api';

function getStockStatus(current: number, min: number) {
    if (current <= 0) return { label: 'OUT OF STOCK', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' };
    if (current < min) return { label: 'LOW STOCK', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' };
    return { label: 'IN STOCK', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' };
}

export default function SuppliesPage() {
    const [supplies, setSupplies] = useState<Supply[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All Categories');
    const [form, setForm] = useState({
        name: '',
        category: '',
        currentStock: '',
        minStock: '',
        maxStock: '',
        unit: '',
        expiryDate: '',
    });

    const normalizeSupplies = (list: any[]): Supply[] => {
        return list.map((item: any) => ({
            id: String(item?.id ?? item?.supplyId ?? ''),
            name: String(item?.name ?? 'Unnamed Supply'),
            category: String(item?.category ?? 'Other'),
            tubeColor: item?.tubeColor ? String(item.tubeColor) : undefined,
            currentStock: Number(item?.currentStock ?? item?.stockQuantity ?? 0),
            minStock: Number(item?.minStock ?? item?.minimumStock ?? 0),
            maxStock: Number(item?.maxStock ?? item?.maximumStock ?? 0),
            unit: String(item?.unit ?? 'units'),
            lastRestocked: String(item?.lastRestocked ?? item?.updatedAt ?? '-'),
            expiryDate: String(item?.expiryDate ?? '-'),
        }));
    };

    const fetchSupplies = async (showPageLoading = true) => {
        try {
            if (showPageLoading) setLoading(true);
            setError(null);
            const data = await getSupplies();
            const list = data?.content ?? data ?? [];
            setSupplies(normalizeSupplies(Array.isArray(list) ? list : []));
        } catch (err: any) {
            setError(err?.message || 'Failed to load supplies.');
            setSupplies([]);
        } finally {
            if (showPageLoading) setLoading(false);
        }
    };

    useEffect(() => {
        fetchSupplies(true);
    }, []);

    const categories = useMemo(() => {
        const dynamicCategories = Array.from(new Set(supplies.map((s) => s.category).filter(Boolean)));
        return ['All Categories', ...dynamicCategories];
    }, [supplies]);

    const filtered = useMemo(() => {
        return supplies.filter((s) => {
            const q = searchQuery.toLowerCase();
            const matchesSearch = !q || s.name.toLowerCase().includes(q);
            const matchesCategory = categoryFilter === 'All Categories' || s.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });
    }, [supplies, searchQuery, categoryFilter]);

    const lowStockCount = supplies.filter(s => s.currentStock < s.minStock).length;

    const resetForm = () => {
        setForm({
            name: '',
            category: '',
            currentStock: '',
            minStock: '',
            maxStock: '',
            unit: '',
            expiryDate: '',
        });
    };

    const handleCreateSupply = async (e: React.FormEvent) => {
        e.preventDefault();
        const currentStock = Number(form.currentStock);
        const minStock = Number(form.minStock);
        const maxStock = Number(form.maxStock);

        if (!form.name.trim() || !form.category.trim() || !form.unit.trim()) {
            setError('Name, category, and unit are required.');
            return;
        }
        if ([currentStock, minStock, maxStock].some((v) => Number.isNaN(v) || v < 0)) {
            setError('Stock values must be valid non-negative numbers.');
            return;
        }
        if (maxStock < minStock) {
            setError('Max stock must be greater than or equal to min stock.');
            return;
        }

        try {
            setSubmitting(true);
            setError(null);
            await createSupply({
                name: form.name.trim(),
                category: form.category.trim(),
                currentStock,
                minStock,
                maxStock,
                unit: form.unit.trim(),
                expiryDate: form.expiryDate || undefined,
            });
            setShowAddModal(false);
            resetForm();
            await fetchSupplies(false);
        } catch (err: any) {
            setError(err?.message || 'Failed to create supply item.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="material-icons text-5xl text-slate-300 animate-spin">progress_activity</span>
                <p className="text-sm text-slate-400 font-medium">Loading supplies...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Supplies Inventory</h1>
                    <p className="text-sm text-slate-500 mt-1">Track collection supplies and reorder when stock is low.</p>
                    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                </div>
                <div className="flex items-center gap-2">
                    {lowStockCount > 0 && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl">
                            <span className="material-icons text-lg text-amber-600">warning</span>
                            <span className="text-sm font-semibold text-amber-700">{lowStockCount} item(s) low stock</span>
                        </div>
                    )}
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors"
                    >
                        <span className="material-icons text-base">add</span>
                        Add Inventory
                    </button>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-800">Add Inventory Item</h2>
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    resetForm();
                                }}
                                className="p-1 rounded-lg hover:bg-slate-100"
                            >
                                <span className="material-icons text-slate-500">close</span>
                            </button>
                        </div>
                        <form onSubmit={handleCreateSupply} className="space-y-3">
                            <input
                                type="text"
                                placeholder="Item name"
                                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                value={form.name}
                                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Category"
                                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                value={form.category}
                                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                                required
                            />
                            <div className="grid grid-cols-3 gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Current"
                                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    value={form.currentStock}
                                    onChange={(e) => setForm((prev) => ({ ...prev, currentStock: e.target.value }))}
                                    required
                                />
                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Min"
                                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    value={form.minStock}
                                    onChange={(e) => setForm((prev) => ({ ...prev, minStock: e.target.value }))}
                                    required
                                />
                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Max"
                                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    value={form.maxStock}
                                    onChange={(e) => setForm((prev) => ({ ...prev, maxStock: e.target.value }))}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    placeholder="Unit (e.g., tubes)"
                                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    value={form.unit}
                                    onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                                    required
                                />
                                <input
                                    type="date"
                                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    value={form.expiryDate}
                                    onChange={(e) => setForm((prev) => ({ ...prev, expiryDate: e.target.value }))}
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddModal(false);
                                        resetForm();
                                    }}
                                    className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary/90 disabled:opacity-60"
                                >
                                    {submitting ? 'Saving...' : 'Save Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="relative flex-1">
                        <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                        <input type="text" placeholder="Search supplies..." className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>
                    <select className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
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
