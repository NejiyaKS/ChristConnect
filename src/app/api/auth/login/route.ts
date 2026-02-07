import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminCredentials, setAdminSession, clearAdminSession } from '@/lib/auth';

/**
 * POST /api/auth/login - Admin login
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { username, password } = body;

        if (!username || !password) {
            return NextResponse.json(
                { error: 'Username and password are required' },
                { status: 400 }
            );
        }

        if (verifyAdminCredentials(username, password)) {
            await setAdminSession();
            return NextResponse.json({
                success: true,
                message: 'Login successful'
            });
        }

        return NextResponse.json(
            { error: 'Invalid credentials' },
            { status: 401 }
        );
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Login failed' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/auth/login - Logout
 */
export async function DELETE() {
    try {
        await clearAdminSession();
        return NextResponse.json({
            success: true,
            message: 'Logged out'
        });
    } catch (error) {
        console.error('Logout error:', error);
        return NextResponse.json(
            { error: 'Logout failed' },
            { status: 500 }
        );
    }
}
