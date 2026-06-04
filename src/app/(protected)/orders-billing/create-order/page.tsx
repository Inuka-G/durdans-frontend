'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrderPatient, LabTest } from '@/types/orders-billing';
import { formatCurrency, calculateServiceCharge, calculateTotal } from '@/constants/orders-billing';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockPatients: OrderPatient[] = [
    { id: '1', patientId: 'DH-88291', fullName: 'Anura Kumara J.', age: 42, gender: 'Male', phone: '+94 77 123 4567' },
    { id: '2', patientId: 'DH-88302', fullName: 'Nilmini Perera', age: 35, gender: 'Female', phone: '+94 77 987 6543' },
    { id: '3', patientId: 'DH-77102', fullName: 'Kamala Perera', age: 58, gender: 'Female', phone: '+94 71 234 5678' },
    { id: '4', patientId: 'DH-65234', fullName: 'Rohan Fernando', age: 45, gender: 'Male', phone: '+94 76 345 6789' },
    { id: '5', patientId: 'DH-54112', fullName: 'Nimal Silva', age: 30, gender: 'Male', phone: '+94 70 456 7890' },
];

const mockTests: LabTest[] = [
    { id: '1', testCode: 'LBT-001', testName: 'Complete Blood Count (CBC)', category: 'Hematology', price: 1200 },
    { id: '2', testCode: 'LBT-042', testName: 'Lipid Profile', category: 'Biochemistry', price: 2450 },
    { id: '3', testCode: 'LBT-011', testName: 'Fasting Blood Sugar (FBS)', category: 'Biochemistry', price: 850 },
    { id: '4', testCode: 'LBT-005', testName: 'HbA1c', category: 'Biochemistry', price: 1800 },
    { id: '5', testCode: 'LBT-023', testName: 'Liver Function Test (LFT)', category: 'Biochemistry', price: 2200 },
    { id: '6', testCode: 'LBT-034', testName: 'Kidney Function Test (KFT)', category: 'Biochemistry', price: 1900 },
    { id: '7', testCode: 'LBT-056', testName: 'Full Blood Count (FBC)', category: 'Hematology', price: 1200 },
    { id: '8', testCode: 'LBT-067', testName: 'Urine Full Report (UFR)', category: 'Urinalysis', price: 600 },
];

// ─── Page Component ───────────────────────────────────────────────────────────

export default function CreateTestOrderPage() {
    const router = useRouter();
    const [selectedPatient, setSelectedPatient] = useState<OrderPatient | null>(mockPatients[0]);
    const [selectedTests, setSelectedTests] = useState<LabTest[]>([mockTests[0], mockTests[1], mockTests[2]]);
    const [searchQuery, setSearchQuery] = useState('');
    const [testSearchQuery, setTestSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const subtotal = selectedTests.reduce((sum, test) => sum + test.price, 0);
    const serviceCharge = calculateServiceCharge(subtotal);
    const totalAmount = calculateTotal(subtotal, 0);

    // Patient search
    const filteredPatients = mockPatients.filter(p =>
        searchQuery.trim() === '' ? false : (
            p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.phone.includes(searchQuery)
        )
    );

    const handleSelectPatient = (patient: OrderPatient) => {
        setSelectedPatient(patient);
        setIsSearching(false);
        setSearchQuery('');
    };

    const handleChangePatient = () => {
        setSelectedPatient(null);
        setIsSearching(true);
        setSearchQuery('');
    };

    // Test toggle
    const handleTestToggle = (test: LabTest) => {
        const isSelected = selectedTests.some(t => t.id === test.id);
        if (isSelected) {
            setSelectedTests(selectedTests.filter(t => t.id !== test.id));
        } else {
            setSelectedTests([...selectedTests, test]);
        }
    };

    const filteredTests = mockTests.filter(test =>
        test.testName.toLowerCase().includes(testSearchQuery.toLowerCase()) ||
        test.testCode.toLowerCase().includes(testSearchQuery.toLowerCase())
    );

    // Create order
    const handleCreateOrder = () => {
        if (!selectedPatient) { alert('Please select a patient'); return; }
        if (selectedTests.length === 0) { alert('Please select at least one test'); return; }
        alert('Order created successfully!');
    };

    return (
        <div>
            {/* ── Header ── */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Create New Test Order</h1>
                <p className="text-sm text-slate-500 mt-1">Select patient and tests to generate a laboratory order.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ── Left Column ── */}
                <div className="lg:col-span-2 space-y-6">

                    {/* ── Step 1: Patient Selection ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
                            <h2 className="text-lg font-bold text-slate-800">Patient Selection</h2>
                        </div>

                        {/* Search input */}
                        {(isSearching || !selectedPatient) && (
                            <div className="relative mb-4">
                                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                                <input
                                    type="text"
                                    placeholder="Search Patient by Name, ID, or Phone Number..."
                                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                />

                                {/* Search results */}
                                {filteredPatients.length > 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                                        {filteredPatients.map((patient) => (
                                            <div
                                                key={patient.id}
                                                className="flex items-center gap-3 px-4 py-3 hover:bg-primary/5 cursor-pointer border-b border-slate-50 last:border-0 transition-colors"
                                                onClick={() => handleSelectPatient(patient)}
                                            >
                                                <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                                                    <span className="material-icons text-blue-600 text-lg">person</span>
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-semibold text-slate-800 text-sm">{patient.fullName}</p>
                                                    <p className="text-xs text-slate-400">{patient.patientId} • {patient.age}Y / {patient.gender} • {patient.phone}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* No results */}
                                {searchQuery.trim() !== '' && filteredPatients.length === 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 text-sm text-slate-400">
                                        No patients found for &quot;{searchQuery}&quot;
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Selected patient */}
                        {selectedPatient && !isSearching && (
                            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                                <div className="flex items-start justify-between">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                                            <span className="material-icons text-blue-600">person</span>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Patient ID</p>
                                            <p className="font-bold text-slate-800 mb-2">{selectedPatient.patientId}</p>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Full Name</p>
                                            <p className="font-semibold text-slate-800 mb-2">{selectedPatient.fullName}</p>
                                            <div className="flex gap-6 text-sm">
                                                <div>
                                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Age / Gender</p>
                                                    <p className="font-medium text-slate-700">{selectedPatient.age}Y / {selectedPatient.gender}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Phone</p>
                                                    <p className="font-medium text-slate-700">{selectedPatient.phone}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={handleChangePatient} className="text-sm font-semibold text-primary hover:underline">
                                        Change
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* No patient selected prompt */}
                        {!selectedPatient && !isSearching && (
                            <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center">
                                <span className="material-icons text-3xl text-slate-300 mb-2">person_search</span>
                                <p className="text-sm text-slate-400">Search and select a patient above</p>
                            </div>
                        )}
                    </div>

                    {/* ── Step 2: Test Selection ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
                                <h2 className="text-lg font-bold text-slate-800">Test Selection</h2>
                            </div>
                            <div className="relative">
                                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">tune</span>
                                <input
                                    type="text"
                                    placeholder="Filter tests..."
                                    className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-48"
                                    value={testSearchQuery}
                                    onChange={(e) => setTestSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-slate-200">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/80">
                                        <th className="py-3 px-4 border-b border-slate-100 w-10"></th>
                                        <th className="py-3 px-4 border-b border-slate-100">Test Code</th>
                                        <th className="py-3 px-4 border-b border-slate-100">Test Name</th>
                                        <th className="py-3 px-4 border-b border-slate-100">Category</th>
                                        <th className="py-3 px-4 border-b border-slate-100 text-right">Price (LKR)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTests.map((test) => {
                                        const isChecked = selectedTests.some(t => t.id === test.id);
                                        return (
                                            <tr
                                                key={test.id}
                                                className={`border-b border-slate-50 last:border-0 cursor-pointer transition-colors ${isChecked ? 'bg-primary/5' : 'hover:bg-slate-50/50'}`}
                                                onClick={() => handleTestToggle(test)}
                                            >
                                                <td className="py-3 px-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => handleTestToggle(test)}
                                                        className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/30"
                                                    />
                                                </td>
                                                <td className="py-3 px-4 font-semibold text-slate-700">{test.testCode}</td>
                                                <td className="py-3 px-4 text-slate-700">{test.testName}</td>
                                                <td className="py-3 px-4 text-slate-500">{test.category}</td>
                                                <td className="py-3 px-4 text-right font-semibold text-slate-700">{test.price.toLocaleString()}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* ── Right Column: Order Summary ── */}
                <div>
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 sticky top-24">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">3</div>
                            <h2 className="text-lg font-bold text-slate-800">Order Summary</h2>
                        </div>

                        {selectedTests.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-6">No tests selected yet</p>
                        ) : (
                            <div className="space-y-3 mb-6">
                                {selectedTests.map((test) => (
                                    <div key={test.id} className="flex justify-between items-start">
                                        <div className="flex-1 mr-3">
                                            <p className="font-medium text-slate-700 text-sm">{test.testName}</p>
                                            <p className="text-xs text-slate-400">{test.testCode}</p>
                                        </div>
                                        <p className="font-semibold text-slate-700 text-sm">{test.price.toLocaleString()}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="border-t border-slate-100 pt-4 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Subtotal</span>
                                <span className="font-medium text-slate-700">{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Service Charge (5%)</span>
                                <span className="font-medium text-slate-700">{formatCurrency(serviceCharge)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                                <span className="font-bold text-slate-800">Total Amount</span>
                                <span className="text-2xl font-bold text-primary">{formatCurrency(totalAmount)}</span>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            <button
                                onClick={handleCreateOrder}
                                disabled={selectedTests.length === 0 || !selectedPatient}
                                className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Create Order
                            </button>
                            <button
                                onClick={() => router.push('/orders-billing')}
                                className="w-full py-3 bg-white text-slate-600 border border-slate-200 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
