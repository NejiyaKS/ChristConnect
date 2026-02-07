import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            eventId,
            userName,
            userEmail,
            userType = 'student',
            department = '',
            year = '',
            designation = '',
            phone = ''
        } = body;

        // Validation
        if (!eventId || !userName || !userEmail) {
            return NextResponse.json(
                { error: 'Missing required fields: eventId, userName, userEmail' },
                { status: 400 }
            );
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userEmail)) {
            return NextResponse.json(
                { error: 'Invalid email address' },
                { status: 400 }
            );
        }

        // Check if event exists
        const event = db.getEventById(eventId);
        if (!event) {
            return NextResponse.json(
                { error: 'Event not found' },
                { status: 404 }
            );
        }

        // Check for existing registration
        const existing = db.getRegistrationByEmail(eventId, userEmail);
        if (existing) {
            return NextResponse.json(
                { error: 'You are already registered for this event' },
                { status: 409 }
            );
        }

        // Create registration with extended profile
        const registrationId = uuidv4();
        const registration = db.createRegistration({
            id: registrationId,
            event_id: eventId,
            user_name: userName,
            user_email: userEmail,
            user_type: userType,
            department: department,
            year: year,
            designation: designation,
            phone: phone,
            status: 'registered',
            registered_at: new Date().toISOString(),
            checked_in_at: null
        });

        // Get registration count
        const count = db.getRegistrationCount(eventId);

        return NextResponse.json({
            success: true,
            registration: {
                id: registration.id,
                eventId,
                userName,
                userEmail,
                userType,
                status: 'registered'
            },
            registrationNumber: count
        }, { status: 201 });

    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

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

        const registrations = db.getRegistrationsByEventId(eventId);

        return NextResponse.json({ registrations });
    } catch (error) {
        console.error('Get registrations error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
