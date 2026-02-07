'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AnnouncementForm } from '@/components/AnnouncementForm';

interface Event {
    id: string;
    title: string;
    slug: string;
    status: string;
    event_type: string;
    start_date: string | null;
    location: string | null;
    organization_name: string;
}

interface Announcement {
    id: string;
    title: string;
    content: string;
    priority: string;
    created_at: string;
}

interface Registration {
    id: string;
    user_name: string;
    user_email: string;
    status: string;
    registered_at: string;
}

function getPriorityStyle(priority: string): string {
    const styles: Record<string, string> = {
        urgent: 'bg-red-100 text-red-700 border-l-red-500',
        high: 'bg-orange-100 text-orange-700 border-l-orange-500',
        normal: 'bg-blue-100 text-blue-700 border-l-blue-500',
        low: 'bg-gray-100 text-gray-600 border-l-gray-400'
    };
    return styles[priority] || styles.normal;
}

export default function EventManagePage() {
    const params = useParams();
    const eventId = params.id as string;

    const [event, setEvent] = useState<Event | null>(null);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'announcements' | 'registrations'>('overview');

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch event details
            const eventsRes = await fetch('/api/events');
            const eventsData = await eventsRes.json();
            const foundEvent = eventsData.events?.find((e: Event) => e.id === eventId);
            setEvent(foundEvent || null);

            // Fetch announcements
            const annRes = await fetch(`/api/announcements?eventId=${eventId}`);
            const annData = await annRes.json();
            setAnnouncements(annData.announcements || []);

            // Fetch registrations
            const regRes = await fetch(`/api/register?eventId=${eventId}`);
            const regData = await regRes.json();
            setRegistrations(regData.registrations || []);
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId]);

    const updateStatus = async (newStatus: string) => {
        try {
            const response = await fetch('/api/events', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId, status: newStatus })
            });
            if (response.ok) {
                fetchData();
            }
        } catch (error) {
            console.error('Update status error:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin text-4xl mb-4">⏳</div>
                    <p className="text-gray-600">Loading event...</p>
                </div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-6xl">😕</span>
                    <h2 className="text-xl font-bold mt-4">Event not found</h2>
                    <Link href="/admin" className="btn btn-primary mt-4">Back to Admin</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="container py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="text-gray-500 hover:text-gray-700">
                            ← Back
                        </Link>
                        <div className="h-6 w-px bg-gray-300" />
                        <h1 className="text-xl font-bold text-gray-900">{event.title}</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href={`/events/${event.slug}`}
                            className="btn btn-secondary text-sm"
                            target="_blank"
                        >
                            👁️ View Live
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container py-8">
                {/* Quick Stats */}
                <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-4 border border-gray-100">
                        <div className="text-2xl font-bold text-indigo-600">{registrations.length}</div>
                        <div className="text-sm text-gray-600">Registrations</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-100">
                        <div className="text-2xl font-bold text-purple-600">{announcements.length}</div>
                        <div className="text-sm text-gray-600">Announcements</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-100">
                        <div className={`text-2xl font-bold ${event.status === 'published' ? 'text-green-600' : 'text-gray-600'}`}>
                            {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                        </div>
                        <div className="text-sm text-gray-600">Status</div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-100">
                        <div className="text-2xl font-bold text-blue-600 capitalize">{event.event_type}</div>
                        <div className="text-sm text-gray-600">Type</div>
                    </div>
                </div>

                {/* Status Actions */}
                <div className="bg-white rounded-xl p-4 mb-8 border border-gray-100">
                    <span className="text-sm font-medium text-gray-700 mr-4">Quick Actions:</span>
                    <div className="inline-flex gap-2">
                        {event.status !== 'published' && (
                            <button onClick={() => updateStatus('published')} className="btn btn-primary text-sm">
                                🚀 Publish
                            </button>
                        )}
                        {event.status === 'published' && (
                            <button onClick={() => updateStatus('ongoing')} className="btn btn-accent text-sm">
                                ▶️ Start Event
                            </button>
                        )}
                        {event.status !== 'archived' && (
                            <button onClick={() => updateStatus('archived')} className="btn btn-secondary text-sm">
                                📦 Archive
                            </button>
                        )}
                        {event.status !== 'draft' && (
                            <button onClick={() => updateStatus('draft')} className="btn btn-outline text-sm">
                                📝 Unpublish
                            </button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    {(['overview', 'announcements', 'registrations'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg font-medium transition-all capitalize ${activeTab === tab
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-white text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {tab === 'overview' && '📊 '}
                            {tab === 'announcements' && '📢 '}
                            {tab === 'registrations' && '👥 '}
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                    <div className="bg-white rounded-xl p-6 border border-gray-100">
                        <h2 className="font-bold text-gray-900 mb-4">Event Details</h2>
                        <dl className="space-y-4">
                            <div>
                                <dt className="text-sm text-gray-500">Location</dt>
                                <dd className="font-medium">{event.location || 'TBD'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Start Date</dt>
                                <dd className="font-medium">
                                    {event.start_date ? new Date(event.start_date).toLocaleString() : 'TBD'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Organization</dt>
                                <dd className="font-medium">{event.organization_name}</dd>
                            </div>
                        </dl>
                    </div>
                )}

                {activeTab === 'announcements' && (
                    <div className="space-y-4">
                        <AnnouncementForm eventId={eventId} onSuccess={fetchData} />

                        {announcements.length === 0 ? (
                            <div className="text-center py-8 bg-white rounded-xl">
                                <span className="text-4xl">📭</span>
                                <p className="text-gray-600 mt-2">No announcements yet</p>
                            </div>
                        ) : (
                            announcements.map(ann => (
                                <div
                                    key={ann.id}
                                    className={`p-4 rounded-lg border-l-4 ${getPriorityStyle(ann.priority)}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-semibold">{ann.title}</h4>
                                        <span className="text-xs opacity-70">
                                            {new Date(ann.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm">{ann.content}</p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'registrations' && (
                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                        {registrations.length === 0 ? (
                            <div className="text-center py-8">
                                <span className="text-4xl">👥</span>
                                <p className="text-gray-600 mt-2">No registrations yet</p>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Registered</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {registrations.map(reg => (
                                        <tr key={reg.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium text-gray-900">{reg.user_name}</td>
                                            <td className="px-4 py-3 text-gray-600">{reg.user_email}</td>
                                            <td className="px-4 py-3">
                                                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                                    {reg.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-500">
                                                {new Date(reg.registered_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
