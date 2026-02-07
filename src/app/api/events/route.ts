import { NextRequest, NextResponse } from 'next/server';
import { db, ThemeConfig, EnabledModules } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            title,
            slug,
            shortDescription,
            description,
            eventType,
            organizationId,
            startDate,
            endDate,
            location,
            themeConfig,
            enabledModules
        } = body;

        // Validation
        if (!title || !slug || !shortDescription) {
            return NextResponse.json(
                { error: 'Missing required fields: title, slug, shortDescription' },
                { status: 400 }
            );
        }

        // Check for existing slug
        const existing = db.getEventBySlug(slug);
        if (existing) {
            return NextResponse.json(
                { error: 'An event with this slug already exists' },
                { status: 409 }
            );
        }

        // Create event
        const eventId = uuidv4();

        const newEvent = db.createEvent({
            id: eventId,
            organization_id: organizationId || 'org-1',
            title,
            slug,
            description: description || '',
            short_description: shortDescription,
            event_type: eventType || 'event',
            status: 'published',
            start_date: startDate || null,
            end_date: endDate || null,
            location: location || '',
            tags: [],
            cover_image: null,
            theme_config: (themeConfig || { primaryColor: '#6366f1', secondaryColor: '#f1f5f9', backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#f59e0b', fontFamily: 'Inter' }) as ThemeConfig,
            enabled_modules: (enabledModules || { registration: true, announcements: true }) as EnabledModules
        });

        return NextResponse.json({
            success: true,
            event: {
                id: newEvent.id,
                slug: newEvent.slug,
                title: newEvent.title
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Create event error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const events = db.getAllEvents();
        return NextResponse.json({ events });
    } catch (error) {
        console.error('Get events error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { eventId, status } = body;

        if (!eventId || !status) {
            return NextResponse.json(
                { error: 'Missing required fields: eventId, status' },
                { status: 400 }
            );
        }

        const validStatuses = ['draft', 'published', 'ongoing', 'archived'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status. Must be one of: draft, published, ongoing, archived' },
                { status: 400 }
            );
        }

        const success = db.updateEventStatus(eventId, status);

        if (!success) {
            return NextResponse.json(
                { error: 'Event not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, status });
    } catch (error) {
        console.error('Update event status error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
