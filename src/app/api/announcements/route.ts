import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

/**
 * GET /api/announcements?eventId=xxx - Get announcements for an event
 * POST /api/announcements - Create a new announcement
 */

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const eventId = searchParams.get('eventId');

        if (!eventId) {
            return NextResponse.json(
                { error: 'eventId is required' },
                { status: 400 }
            );
        }

        const announcements = db.getAnnouncementsByEventId(eventId);

        return NextResponse.json({
            success: true,
            count: announcements.length,
            announcements
        });
    } catch (error) {
        console.error('Get announcements error:', error);
        return NextResponse.json(
            { error: 'Failed to get announcements' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { eventId, title, content, priority = 'normal' } = body;

        // Validation
        if (!eventId || !title || !content) {
            return NextResponse.json(
                { error: 'Missing required fields: eventId, title, content' },
                { status: 400 }
            );
        }

        // Validate priority
        const validPriorities = ['low', 'normal', 'high', 'urgent'];
        if (!validPriorities.includes(priority)) {
            return NextResponse.json(
                { error: 'Invalid priority. Must be: low, normal, high, urgent' },
                { status: 400 }
            );
        }

        // Check event exists
        const event = db.getEventById(eventId);
        if (!event) {
            return NextResponse.json(
                { error: 'Event not found' },
                { status: 404 }
            );
        }

        // Create announcement
        const announcement = db.createAnnouncement({
            id: uuidv4(),
            event_id: eventId,
            title,
            content,
            priority: priority as 'low' | 'normal' | 'high' | 'urgent',
            created_at: new Date().toISOString()
        });

        return NextResponse.json({
            success: true,
            announcement
        }, { status: 201 });
    } catch (error) {
        console.error('Create announcement error:', error);
        return NextResponse.json(
            { error: 'Failed to create announcement' },
            { status: 500 }
        );
    }
}
