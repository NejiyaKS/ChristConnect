import { NextRequest, NextResponse } from 'next/server';
import { gemini } from '@/lib/gemini';

/**
 * POST /api/ai/enhance - Enhance event with AI-generated content
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { title, description } = body;

        if (!title) {
            return NextResponse.json(
                { error: 'Title is required' },
                { status: 400 }
            );
        }

        const enhancement = await gemini.enhanceEvent(title, description || '');

        return NextResponse.json({
            success: true,
            aiEnabled: gemini.isEnabled(),
            ...enhancement
        });
    } catch (error) {
        console.error('AI enhance error:', error);
        return NextResponse.json(
            { error: 'Failed to enhance event' },
            { status: 500 }
        );
    }
}
