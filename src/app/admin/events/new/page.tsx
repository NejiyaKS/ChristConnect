'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface FormData {
    title: string;
    slug: string;
    shortDescription: string;
    description: string;
    eventType: string;
    organizationId: string;
    startDate: string;
    endDate: string;
    location: string;
    themePreset: string;
    primaryColor: string;
    enableRegistration: boolean;
    enableAnnouncements: boolean;
}

interface AISuggestions {
    loading: boolean;
    shortDescription: string;
    tags: string[];
    category: string;
    eventType: string;
}

const THEME_PRESETS = [
    { id: 'neon', name: 'Neon Glow', colors: { primary: '#00ff88', bg: '#0a0a0a', text: '#ffffff' } },
    { id: 'professional', name: 'Professional', colors: { primary: '#1e40af', bg: '#ffffff', text: '#1e293b' } },
    { id: 'minimal', name: 'Minimal', colors: { primary: '#171717', bg: '#ffffff', text: '#171717' } },
    { id: 'festive', name: 'Festive', colors: { primary: '#dc2626', bg: '#fef2f2', text: '#1f2937' } },
];

const EVENT_TYPES = [
    { id: 'hackathon', name: 'Hackathon', icon: '💻' },
    { id: 'workshop', name: 'Workshop', icon: '🔧' },
    { id: 'fest', name: 'Fest/Festival', icon: '🎉' },
    { id: 'seminar', name: 'Seminar/Talk', icon: '🎤' },
    { id: 'competition', name: 'Competition', icon: '🏆' },
    { id: 'meetup', name: 'Meetup', icon: '👥' },
];

export default function CreateEventPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState<FormData>({
        title: '',
        slug: '',
        shortDescription: '',
        description: '',
        eventType: 'workshop',
        organizationId: 'org-1',
        startDate: '',
        endDate: '',
        location: '',
        themePreset: 'professional',
        primaryColor: '#1e40af',
        enableRegistration: true,
        enableAnnouncements: true,
    });

    const [aiSuggestions, setAISuggestions] = useState<AISuggestions>({
        loading: false,
        shortDescription: '',
        tags: [],
        category: '',
        eventType: '',
    });

    const updateField = (field: keyof FormData, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Auto-generate slug from title
        if (field === 'title' && typeof value === 'string') {
            const slug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            setFormData(prev => ({ ...prev, slug }));
        }
    };

    const generateAISuggestions = async () => {
        if (!formData.title || !formData.description) return;

        setAISuggestions(prev => ({ ...prev, loading: true }));

        try {
            const response = await fetch('/api/ai/enhance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description
                })
            });

            if (response.ok) {
                const data = await response.json();
                setAISuggestions({
                    loading: false,
                    shortDescription: data.shortDescription || '',
                    tags: data.suggestedTags || [],
                    category: data.suggestedCategory || '',
                    eventType: '', // Will use tags endpoint
                });

                // Auto-fill short description if empty
                if (!formData.shortDescription && data.shortDescription) {
                    updateField('shortDescription', data.shortDescription);
                }
            }
        } catch (error) {
            console.error('AI suggestions error:', error);
        } finally {
            setAISuggestions(prev => ({ ...prev, loading: false }));
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setError(null);

        try {
            const selectedTheme = THEME_PRESETS.find(t => t.id === formData.themePreset);

            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: formData.title,
                    slug: formData.slug,
                    shortDescription: formData.shortDescription,
                    description: formData.description,
                    eventType: formData.eventType,
                    organizationId: formData.organizationId,
                    startDate: formData.startDate || null,
                    endDate: formData.endDate || null,
                    location: formData.location,
                    themeConfig: {
                        preset: formData.themePreset,
                        primaryColor: selectedTheme?.colors.primary || formData.primaryColor,
                        secondaryColor: '#f1f5f9',
                        backgroundColor: selectedTheme?.colors.bg || '#ffffff',
                        textColor: selectedTheme?.colors.text || '#0f172a',
                        accentColor: '#f59e0b',
                        fontFamily: formData.themePreset === 'neon' ? 'Orbitron' : 'Inter'
                    },
                    enabledModules: {
                        registration: formData.enableRegistration,
                        announcements: formData.enableAnnouncements
                    }
                })
            });

            const data = await response.json();

            if (response.ok) {
                router.push(`/events/${data.event.slug}`);
            } else {
                setError(data.error || 'Failed to create event');
            }
        } catch (error) {
            console.error('Submit error:', error);
            setError('Failed to create event. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep1 = () => (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">📝 Event Details</h2>

            {/* Title */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Title *</label>
                <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    className="input"
                    placeholder="e.g. HackNight 2026"
                />
            </div>

            {/* Slug */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">URL Slug</label>
                <div className="flex items-center gap-2">
                    <span className="text-gray-500">/events/</span>
                    <input
                        type="text"
                        value={formData.slug}
                        onChange={(e) => updateField('slug', e.target.value)}
                        className="input flex-1"
                        placeholder="hacknight-2026"
                    />
                </div>
            </div>

            {/* Event Type */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Type *</label>
                <div className="grid grid-cols-3 gap-3">
                    {EVENT_TYPES.map(type => (
                        <button
                            key={type.id}
                            type="button"
                            onClick={() => updateField('eventType', type.id)}
                            className={`
                p-4 rounded-xl border-2 text-center transition-all
                ${formData.eventType === type.id
                                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                    : 'border-gray-200 hover:border-gray-300'}
              `}
                        >
                            <span className="text-2xl block mb-1">{type.icon}</span>
                            <span className="text-sm font-medium">{type.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Description */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Description *</label>
                <textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    className="input min-h-32"
                    placeholder="Describe your event in detail..."
                    rows={4}
                />
            </div>

            {/* AI Enhancement Button */}
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={generateAISuggestions}
                    disabled={!formData.title || !formData.description || aiSuggestions.loading}
                    className="btn btn-secondary flex items-center gap-2"
                >
                    {aiSuggestions.loading ? (
                        <>
                            <span className="animate-spin">⏳</span>
                            Generating...
                        </>
                    ) : (
                        <>
                            <span>🤖</span>
                            AI Suggest Content
                        </>
                    )}
                </button>
                {aiSuggestions.shortDescription && (
                    <span className="text-sm text-green-600">✓ Suggestions ready!</span>
                )}
            </div>

            {/* Short Description */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Short Description *
                    {aiSuggestions.shortDescription && (
                        <button
                            type="button"
                            onClick={() => updateField('shortDescription', aiSuggestions.shortDescription)}
                            className="ml-2 text-indigo-600 hover:underline text-xs"
                        >
                            (Use AI suggestion)
                        </button>
                    )}
                </label>
                <input
                    type="text"
                    value={formData.shortDescription}
                    onChange={(e) => updateField('shortDescription', e.target.value)}
                    className="input"
                    placeholder="One-line summary (max 120 chars)"
                    maxLength={120}
                />
                {aiSuggestions.shortDescription && formData.shortDescription !== aiSuggestions.shortDescription && (
                    <p className="text-xs text-gray-500 mt-1">
                        AI Suggested: {aiSuggestions.shortDescription}
                    </p>
                )}
            </div>

            {/* Date & Location */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date & Time</label>
                    <input
                        type="datetime-local"
                        value={formData.startDate}
                        onChange={(e) => updateField('startDate', e.target.value)}
                        className="input"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date & Time</label>
                    <input
                        type="datetime-local"
                        value={formData.endDate}
                        onChange={(e) => updateField('endDate', e.target.value)}
                        className="input"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    className="input"
                    placeholder="e.g. Main Auditorium, Tech Block"
                />
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">🎨 Theme & Style</h2>

            <p className="text-gray-600">Choose a theme that reflects your event&apos;s vibe</p>

            <div className="grid grid-cols-2 gap-4">
                {THEME_PRESETS.map(theme => (
                    <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                            updateField('themePreset', theme.id);
                            updateField('primaryColor', theme.colors.primary);
                        }}
                        className={`
              p-6 rounded-xl border-2 text-left transition-all
              ${formData.themePreset === theme.id
                                ? 'border-indigo-500 ring-2 ring-indigo-200'
                                : 'border-gray-200 hover:border-gray-300'}
            `}
                    >
                        <div
                            className="w-full h-20 rounded-lg mb-4 flex items-center justify-center"
                            style={{
                                backgroundColor: theme.colors.bg,
                                border: theme.colors.bg === '#ffffff' ? '1px solid #e5e7eb' : 'none'
                            }}
                        >
                            <span
                                className="text-2xl font-bold px-4 py-2 rounded"
                                style={{
                                    color: theme.colors.primary,
                                    textShadow: theme.id === 'neon' ? `0 0 20px ${theme.colors.primary}` : 'none'
                                }}
                            >
                                {theme.name}
                            </span>
                        </div>
                        <h3 className="font-semibold text-gray-900">{theme.name}</h3>
                        <div className="flex gap-2 mt-2">
                            <div
                                className="w-6 h-6 rounded-full border border-gray-200"
                                style={{ backgroundColor: theme.colors.primary }}
                            />
                            <div
                                className="w-6 h-6 rounded-full border border-gray-200"
                                style={{ backgroundColor: theme.colors.bg }}
                            />
                        </div>
                    </button>
                ))}
            </div>

            {/* Live Preview */}
            <div className="mt-8">
                <h3 className="font-semibold text-gray-700 mb-3">Live Preview</h3>
                <div
                    className="p-6 rounded-xl border"
                    style={{
                        backgroundColor: THEME_PRESETS.find(t => t.id === formData.themePreset)?.colors.bg,
                        color: THEME_PRESETS.find(t => t.id === formData.themePreset)?.colors.text,
                        borderColor: formData.primaryColor
                    }}
                >
                    <h4 className="text-xl font-bold mb-2" style={{ color: formData.primaryColor }}>
                        {formData.title || 'Your Event Title'}
                    </h4>
                    <p className="text-sm opacity-80 mb-4">
                        {formData.shortDescription || 'Your event description will appear here'}
                    </p>
                    <button
                        className="px-4 py-2 rounded-lg font-semibold text-white"
                        style={{ backgroundColor: formData.primaryColor }}
                    >
                        Register Now
                    </button>
                </div>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">⚙️ Modules & Features</h2>

            <p className="text-gray-600">Enable the features you need for your event</p>

            <div className="space-y-4">
                {/* Registration Module */}
                <div
                    className={`
            p-5 rounded-xl border-2 cursor-pointer transition-all
            ${formData.enableRegistration
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'}
          `}
                    onClick={() => updateField('enableRegistration', !formData.enableRegistration)}
                >
                    <div className="flex items-start gap-4">
                        <div className={`
              w-6 h-6 rounded-full border-2 flex items-center justify-center
              ${formData.enableRegistration
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300'}
            `}>
                            {formData.enableRegistration && '✓'}
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">📋 Registration</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Allow attendees to register for your event with name and email
                            </p>
                        </div>
                    </div>
                </div>

                {/* Announcements Module */}
                <div
                    className={`
            p-5 rounded-xl border-2 cursor-pointer transition-all
            ${formData.enableAnnouncements
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'}
          `}
                    onClick={() => updateField('enableAnnouncements', !formData.enableAnnouncements)}
                >
                    <div className="flex items-start gap-4">
                        <div className={`
              w-6 h-6 rounded-full border-2 flex items-center justify-center
              ${formData.enableAnnouncements
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300'}
            `}>
                            {formData.enableAnnouncements && '✓'}
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">📢 Announcements</h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Post updates and announcements for your event attendees
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI-Generated Tags Preview */}
            {aiSuggestions.tags.length > 0 && (
                <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
                    <h4 className="font-semibold text-indigo-900 mb-2">🤖 AI-Suggested Tags</h4>
                    <div className="flex flex-wrap gap-2">
                        {aiSuggestions.tags.map(tag => (
                            <span
                                key={tag}
                                className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                    <p className="text-xs text-indigo-600 mt-2">
                        Category: {aiSuggestions.category}
                    </p>
                </div>
            )}

            {/* Summary */}
            <div className="mt-8 p-6 bg-gray-50 rounded-xl">
                <h3 className="font-semibold text-gray-900 mb-4">📋 Event Summary</h3>
                <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <dt className="text-gray-500">Title:</dt>
                        <dd className="font-medium">{formData.title || '—'}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-gray-500">Type:</dt>
                        <dd className="font-medium capitalize">{formData.eventType}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-gray-500">Theme:</dt>
                        <dd className="font-medium capitalize">{formData.themePreset}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-gray-500">Location:</dt>
                        <dd className="font-medium">{formData.location || 'TBD'}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-gray-500">Registration:</dt>
                        <dd className="font-medium">{formData.enableRegistration ? '✅ Enabled' : '❌ Disabled'}</dd>
                    </div>
                </dl>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 rounded-xl">
                    {error}
                </div>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="container py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/admin" className="text-gray-500 hover:text-gray-700">
                            ← Back to Admin
                        </Link>
                    </div>
                    <h1 className="text-xl font-bold text-gray-900">Create New Event</h1>
                    <div className="w-24" /> {/* Spacer */}
                </div>
            </header>

            {/* Progress Bar */}
            <div className="bg-white border-b border-gray-200">
                <div className="container py-4">
                    <div className="flex items-center justify-between max-w-2xl mx-auto">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex items-center">
                                <button
                                    onClick={() => setStep(s)}
                                    className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all
                    ${step >= s
                                            ? 'bg-indigo-500 text-white'
                                            : 'bg-gray-200 text-gray-500'}
                  `}
                                >
                                    {s}
                                </button>
                                <span className={`ml-2 text-sm ${step >= s ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                                    {s === 1 ? 'Details' : s === 2 ? 'Theme' : 'Modules'}
                                </span>
                                {s < 3 && (
                                    <div className={`w-16 h-0.5 mx-4 ${step > s ? 'bg-indigo-500' : 'bg-gray-200'}`} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <main className="container py-8">
                <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}

                    {/* Navigation */}
                    <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => setStep(Math.max(1, step - 1))}
                            className="btn btn-secondary"
                            disabled={step === 1}
                        >
                            ← Previous
                        </button>

                        {step < 3 ? (
                            <button
                                type="button"
                                onClick={() => setStep(step + 1)}
                                className="btn btn-primary"
                                disabled={step === 1 && (!formData.title || !formData.shortDescription)}
                            >
                                Next →
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="btn btn-primary"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Creating...' : '🚀 Publish Event'}
                            </button>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
