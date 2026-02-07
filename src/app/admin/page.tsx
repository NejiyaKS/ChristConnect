import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/auth';
import { LogoutButton } from '@/components/LogoutButton';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        draft: 'bg-gray-100 text-gray-700',
        published: 'bg-green-100 text-green-700',
        ongoing: 'bg-blue-100 text-blue-700',
        archived: 'bg-orange-100 text-orange-700'
    };
    return colors[status] || colors.draft;
}

export default async function AdminPage() {
    // Check authentication
    const isAuthenticated = await isAdminAuthenticated();
    if (!isAuthenticated) {
        redirect('/admin/login');
    }

    const organizations = db.getAllOrganizations();
    const events = db.getAllEvents();
    const stats = db.getStats();

    const publishedCount = events.filter(e => e.status === 'published').length;
    const draftCount = events.filter(e => e.status === 'draft').length;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="container py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="text-gray-500 hover:text-gray-700 flex items-center gap-2">
                            <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-gray-200">
                                <Image
                                    src="/logo.jpeg"
                                    alt="Logo"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            ChristConnect
                        </Link>
                        <div className="h-6 w-px bg-gray-300" />
                        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="/discover" className="btn btn-secondary text-sm">
                            🔍 Discover
                        </Link>
                        <Link href="/admin/events/new" className="btn btn-primary">
                            + Create Event
                        </Link>
                        <LogoutButton />
                    </div>
                </div>
            </header>

            <main className="container py-8">
                {/* Authenticated Badge */}
                <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm">
                    <span>✓</span> Logged in as Admin
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="text-3xl font-bold text-indigo-600">{stats.events}</div>
                        <div className="text-gray-600 mt-1">Total Events</div>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="text-3xl font-bold text-green-600">{publishedCount}</div>
                        <div className="text-gray-600 mt-1">Published</div>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="text-3xl font-bold text-orange-600">{stats.registrations}</div>
                        <div className="text-gray-600 mt-1">Registrations</div>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="text-3xl font-bold text-purple-600">{stats.organizations}</div>
                        <div className="text-gray-600 mt-1">Organizations</div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 mb-10 text-white">
                    <h2 className="text-xl font-bold mb-4">⚡ Quick Actions</h2>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/admin/events/new" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                            ➕ New Event
                        </Link>
                        <Link href="/discover" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                            🔍 Search Events
                        </Link>
                        <Link href="/" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                            🏠 View Homepage
                        </Link>
                    </div>
                </div>

                {/* Organizations */}
                <section className="mb-10">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Organizations</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {organizations.map((org) => (
                            <div key={org.id} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                                        <span className="text-lg">🏢</span>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{org.name}</h3>
                                        <p className="text-xs text-gray-500">/{org.slug}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 line-clamp-2">{org.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Events Table */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-900">All Events</h2>
                        <div className="flex gap-2">
                            <span className="text-sm text-gray-500">{draftCount} draft(s)</span>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Event</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Organization</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Type</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {events.map((event) => (
                                    <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <Link href={`/events/${event.slug}`} className="font-medium text-gray-900 hover:text-indigo-600">
                                                {event.title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{event.organization_name}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-600 capitalize">{event.event_type}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(event.status)}`}>
                                                {event.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {event.start_date ? new Date(event.start_date).toLocaleDateString() : 'TBD'}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/admin/events/${event.id}`}
                                                    className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors"
                                                >
                                                    ⚙️ Manage
                                                </Link>
                                                <Link
                                                    href={`/events/${event.slug}`}
                                                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
                                                    title="View"
                                                    target="_blank"
                                                >
                                                    👁️
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {events.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-gray-500">No events yet. Create your first event!</p>
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}
