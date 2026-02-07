'use client';

import { useState } from 'react';

interface RegistrationModuleProps {
    eventId: string;
    eventSlug: string;
    registrationCount: number;
    themeConfig: {
        primaryColor?: string;
        accentColor?: string;
    };
}

const DEPARTMENTS = [
    'Computer Science',
    'Electronics',
    'Mechanical',
    'Civil',
    'Electrical',
    'Information Technology',
    'Biotechnology',
    'Chemical',
    'Other'
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Post Graduate'];

export function RegistrationModule({ eventId, registrationCount, themeConfig }: RegistrationModuleProps) {
    const [formData, setFormData] = useState({
        userName: '',
        userEmail: '',
        department: '',
        year: '',
        phone: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [registrationNumber, setRegistrationNumber] = useState<number | null>(null);

    const primaryColor = themeConfig?.primaryColor || '#6366f1';
    const accentColor = themeConfig?.accentColor || '#8b5cf6';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId,
                    ...formData,
                    userType: 'student'
                })
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setRegistrationNumber(data.registrationNumber);
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5">
                <div className="text-center py-4">
                    <div className="text-5xl mb-3">🎉</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">You&apos;re In!</h3>
                    <p className="text-gray-600 text-sm mb-4">Registration confirmed</p>
                    <div
                        className="inline-block px-6 py-3 rounded-xl text-white font-bold text-xl"
                        style={{ backgroundColor: primaryColor }}
                    >
                        #{registrationNumber}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">Save for check-in</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
            {/* Header */}
            <div
                className="px-5 py-4"
                style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)` }}
            >
                <div className="flex items-center justify-between text-white">
                    <div>
                        <h2 className="font-bold text-lg">Register Now</h2>
                        <p className="text-white/80 text-xs">Student Registration</p>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-bold">{registrationCount}</div>
                        <div className="text-white/80 text-xs">joined</div>
                    </div>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-3">
                {/* Name */}
                <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.userName}
                        onChange={(e) => setFormData(prev => ({ ...prev, userName: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        placeholder="Your full name"
                        required
                    />
                </div>

                {/* Email */}
                <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Email <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="email"
                        value={formData.userEmail}
                        onChange={(e) => setFormData(prev => ({ ...prev, userEmail: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        placeholder="you@college.edu"
                        required
                    />
                </div>

                {/* Phone */}
                <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                    <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        placeholder="+91 XXXXX XXXXX"
                    />
                </div>

                {/* Department & Year */}
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Department <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={formData.department}
                            onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                            required
                        >
                            <option value="">Select</option>
                            {DEPARTMENTS.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Year <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={formData.year}
                            onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
                            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                            required
                        >
                            <option value="">Select</option>
                            {YEARS.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs">
                        ❌ {error}
                    </div>
                )}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 text-white font-semibold rounded-lg shadow hover:shadow-md hover:opacity-90 transition-all disabled:opacity-50"
                    style={{ backgroundColor: primaryColor }}
                >
                    {isSubmitting ? 'Registering...' : 'Complete Registration'}
                </button>

                <p className="text-[10px] text-gray-400 text-center">
                    Faculty access via admin portal
                </p>
            </form>
        </div>
    );
}
