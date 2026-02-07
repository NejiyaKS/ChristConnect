import { NextRequest, NextResponse } from 'next/server';
import { gemini } from '@/lib/gemini';

/**
 * POST /api/ai/tags - Generate tags for event content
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

        const result = await gemini.generateTags(title, description || '');

        return NextResponse.json({
            success: true,
            aiEnabled: gemini.isEnabled(),
            ...result
        });
    } catch (error) {
        console.error('AI tags error:', error);
        return NextResponse.json(
            { error: 'Failed to generate tags' },
            { status: 500 }
        );
    }
}
