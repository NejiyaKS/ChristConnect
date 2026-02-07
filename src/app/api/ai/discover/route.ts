import { NextResponse } from 'next/server';
import { gemini } from '@/lib/gemini';
import { db } from '@/lib/db';

/**
 * GET /api/ai/discover - Get AI-ranked events for discovery feed
 */
export async function GET() {
    try {
        const events = db.getPublishedEvents();

        // Format events for ranking
        const eventsForRanking = events.map(e => ({
            id: e.id,
            title: e.title,
            description: e.description || '',
            tags: e.tags,
            startDate: e.start_date
        }));

        // Get AI rankings
        const rankings = await gemini.rankEvents(eventsForRanking);

        // Create a map for quick lookup
        const rankingMap = new Map(rankings.map(r => [r.eventId, r]));

        // Merge events with rankings and sort by combined score
        const rankedEvents = events.map(event => {
            const ranking = rankingMap.get(event.id) || {
                relevanceScore: 0.5,
                trendingScore: 0.5,
                reasoningFactors: []
            };

            const combinedScore = (ranking.relevanceScore * 0.6) + (ranking.trendingScore * 0.4);

            return {
                ...event,
                aiRanking: {
                    relevanceScore: ranking.relevanceScore,
                    trendingScore: ranking.trendingScore,
                    combinedScore,
                    reasoningFactors: ranking.reasoningFactors
                }
            };
        }).sort((a, b) => b.aiRanking.combinedScore - a.aiRanking.combinedScore);

        return NextResponse.json({
            success: true,
            aiEnabled: gemini.isEnabled(),
            events: rankedEvents
        });
    } catch (error) {
        console.error('AI discover error:', error);
        return NextResponse.json(
            { error: 'Failed to get AI rankings' },
            { status: 500 }
        );
    }
}
