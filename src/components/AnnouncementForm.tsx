'use client';

import { useState } from 'react';

interface AnnouncementFormProps {
    eventId: string;
    onSuccess?: () => void;
}

export function AnnouncementForm({ eventId, onSuccess }: AnnouncementFormProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        priority: 'normal'
    });
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch('/api/announcements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId,
                    ...formData
                })
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setFormData({ title: '', content: '', priority: 'normal' });
                setTimeout(() => {
                    setIsOpen(false);
                    setSuccess(false);
                    onSuccess?.();
                }, 1500);
            } else {
                setError(data.error || 'Failed to create announcement');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const priorityOptions = [
        { value: 'low', label: '💬 Low', color: 'bg-gray-100 text-gray-700' },
        { value: 'normal', label: '📢 Normal', color: 'bg-blue-100 text-blue-700' },
        { value: 'high', label: '⚠️ High', color: 'bg-orange-100 text-orange-700' },
        { value: 'urgent', label: '🚨 Urgent', color: 'bg-red-100 text-red-700' }
    ];

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full p-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-all flex items-center justify-center gap-2"
            >
                <span className="text-xl">📢</span>
                <span className="font-medium">Add Announcement</span>
            </button>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">New Announcement</h3>
                <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                >
                    ✕
                </button>
            </div>

            {success ? (
                <div className="text-center py-6">
                    <span className="text-4xl">✅</span>
                    <p className="text-green-600 font-medium mt-2">Announcement posted!</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Title *
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                            placeholder="What's the headline?"
                            className="w-full p-3 border border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none"
                            required
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Content *
                        </label>
                        <textarea
                            value={formData.content}
                            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                            placeholder="Write your announcement..."
                            rows={3}
                            className="w-full p-3 border border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none resize-none"
                            required
                        />
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Priority
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {priorityOptions.map(option => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, priority: option.value }))}
                                    className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition-all
                    ${formData.priority === option.value
                                            ? option.color + ' ring-2 ring-offset-1 ring-current'
                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}
                  `}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="flex-1 py-2.5 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 py-2.5 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors disabled:opacity-50"
                        >
                            {isSubmitting ? 'Posting...' : '📢 Post Announcement'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
