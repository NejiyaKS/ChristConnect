'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SearchFilter } from '@/components/SearchFilter';

interface Event {
    id: string;
    title: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    event_type: string | null;
    start_date: string | null;
    location: string | null;
    tags: string[];
    organization_name: string;
    theme_config: { primaryColor?: string };
}

function formatDate(dateStr: string | null): string {
    if (!dateStr) return 'TBD';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function getEventTypeColor(type: string | null): string {
    const colors: Record<string, string> = {
        hackathon: 'bg-indigo-100 text-indigo-700',
        fest: 'bg-amber-100 text-amber-700',
        workshop: 'bg-green-100 text-green-700',
        competition: 'bg-orange-100 text-orange-700',
        seminar: 'bg-purple-100 text-purple-700',
    };
    return colors[type || ''] || 'bg-gray-100 text-gray-700';
}

export default function DiscoverPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [eventTypes, setEventTypes] = useState<string[]>([]);

    // Filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [sortBy, setSortBy] = useState('date');

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchQuery) params.set('q', searchQuery);
            if (typeFilter) params.set('type', typeFilter);
            if (sortBy) params.set('sort', sortBy);
            params.set('upcoming', 'true');

            const response = await fetch(`/api/events/search?${params.toString()}`);
            const data = await response.json();

            if (data.success) {
                setEvents(data.events);
                if (data.filters?.eventTypes) {
                    setEventTypes(data.filters.eventTypes);
                }
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError('Failed to load events');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchQuery, typeFilter, sortBy]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <nav className="container py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white/20 backdrop-blur shadow-md border border-white/10">
                            <Image
                                src="/logo.jpeg"
                                alt="Logo"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <span className="text-2xl font-bold">ChristConnect</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-white/80 hover:text-white">Home</Link>
                    </div>
                </nav>

                <div className="container py-12 text-center">
                    <h1 className="text-4xl font-bold mb-4">🔍 Discover Events</h1>
                    <p className="text-xl text-white/80">Find your next campus adventure</p>
                </div>
            </header>

            {/* Main Content */}
            <main className="container py-8">
                {/* Search & Filter */}
                <SearchFilter
                    eventTypes={eventTypes}
                    onSearch={setSearchQuery}
                    onFilterType={setTypeFilter}
                    onSort={setSortBy}
                    currentType={typeFilter}
                    currentSort={sortBy}
                />

                {/* Results Count */}
                <div className="flex items-center justify-between mb-6">
                    <p className="text-gray-600">
                        {loading ? 'Searching...' : `${events.length} event${events.length !== 1 ? 's' : ''} found`}
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-24 mb-4" />
                                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
                                <div className="h-4 bg-gray-200 rounded w-full mb-4" />
                                <div className="h-4 bg-gray-200 rounded w-1/2" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="text-center py-12 bg-white rounded-xl">
                        <span className="text-4xl">😕</span>
                        <p className="text-red-600 mt-4">{error}</p>
                        <button onClick={fetchEvents} className="btn btn-primary mt-4">
                            Try Again
                        </button>
                    </div>
                )}

                {/* Event Grid */}
                {!loading && !error && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((event, index) => (
                            <Link
                                key={event.id}
                                href={`/events/${event.slug}`}
                                className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all group"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                {/* Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getEventTypeColor(event.event_type)}`}>
                                        {event.event_type || 'Event'}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        {formatDate(event.start_date)}
                                    </span>
                                </div>

                                {/* Content */}
                                <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors mb-2">
                                    {event.title}
                                </h3>
                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                    {event.short_description || event.description?.slice(0, 100)}
                                </p>

                                {/* Meta */}
                                <div className="text-sm text-gray-500 mb-4">
                                    📍 {event.location || 'TBD'}
                                </div>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {event.tags.slice(0, 3).map(tag => (
                                        <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <span className="text-sm text-gray-600">{event.organization_name}</span>
                                    <span className="text-indigo-600 font-medium text-sm group-hover:translate-x-1 transition-transform">
                                        View →
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && events.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-xl">
                        <span className="text-6xl">🔍</span>
                        <h3 className="text-xl font-bold text-gray-900 mt-4">No events found</h3>
                        <p className="text-gray-600 mt-2">Try adjusting your search or filters</p>
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setTypeFilter('');
                            }}
                            className="btn btn-primary mt-4"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
