import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * GET /api/events/search - Search and filter events
 * Query params:
 * - q: Search query (searches title, description)
 * - type: Event type filter
 * - status: Event status filter
 * - sort: Sort by (date, title, relevance)
 * - upcoming: Boolean to filter only upcoming events
 */
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q')?.toLowerCase() || '';
        const typeFilter = searchParams.get('type') || '';
        const statusFilter = searchParams.get('status') || '';
        const sortBy = searchParams.get('sort') || 'date';
        const upcomingOnly = searchParams.get('upcoming') === 'true';

        // Get all events
        let events = db.getAllEvents();

        // Apply search query
        if (query) {
            events = events.filter(event =>
                event.title.toLowerCase().includes(query) ||
                event.description?.toLowerCase().includes(query) ||
                event.short_description?.toLowerCase().includes(query) ||
                event.tags.some(tag => tag.toLowerCase().includes(query)) ||
                event.location?.toLowerCase().includes(query)
            );
        }

        // Filter by type
        if (typeFilter) {
            events = events.filter(event => event.event_type === typeFilter);
        }

        // Filter by status
        if (statusFilter) {
            events = events.filter(event => event.status === statusFilter);
        } else {
            // Default to published only for public searches
            events = events.filter(event => event.status === 'published');
        }

        // Filter upcoming only
        if (upcomingOnly) {
            const now = new Date();
            events = events.filter(event => {
                if (!event.start_date) return true;
                return new Date(event.start_date) >= now;
            });
        }

        // Sort
        switch (sortBy) {
            case 'date':
                events.sort((a, b) => {
                    if (!a.start_date) return 1;
                    if (!b.start_date) return -1;
                    return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
                });
                break;
            case 'title':
                events.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'recent':
                events.sort((a, b) =>
                    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                );
                break;
        }

        // Get unique event types for filter options
        const eventTypes = [...new Set(db.getAllEvents().map(e => e.event_type).filter(Boolean))];

        return NextResponse.json({
            success: true,
            count: events.length,
            events,
            filters: {
                eventTypes,
                query,
                type: typeFilter,
                status: statusFilter,
                sort: sortBy
            }
        });
    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json(
            { error: 'Search failed' },
            { status: 500 }
        );
    }
}
