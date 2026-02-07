import { cookies } from 'next/headers';

// Simple admin credentials (in production, use env vars and hashing)
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'campusflow2026';
const AUTH_TOKEN_NAME = 'cf_admin_token';
const AUTH_TOKEN_VALUE = 'authenticated_admin_session';

/**
 * Verify admin login credentials
 */
export function verifyAdminCredentials(username: string, password: string): boolean {
    return username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

/**
 * Set admin session cookie
 */
export async function setAdminSession(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(AUTH_TOKEN_NAME, AUTH_TOKEN_VALUE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/'
    });
}

/**
 * Check if admin is authenticated
 */
export async function isAdminAuthenticated(): Promise<boolean> {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_TOKEN_NAME);
    return token?.value === AUTH_TOKEN_VALUE;
}

/**
 * Clear admin session
 */
export async function clearAdminSession(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_TOKEN_NAME);
}

// User types for registration
export type UserType = 'student' | 'faculty' | 'organizer';

export interface UserProfile {
    type: UserType;
    department?: string;
    year?: string; // For students
    designation?: string; // For faculty
}
