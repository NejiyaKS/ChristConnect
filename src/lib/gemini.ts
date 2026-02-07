import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export interface TagSuggestion {
    tags: string[];
    category: string;
    eventType: string;
    confidence: number;
}

export interface EventEnhancement {
    shortDescription: string;
    suggestedTags: string[];
    suggestedCategory: string;
    aiScore: number;
}

export interface DiscoveryScore {
    eventId: string;
    relevanceScore: number;
    trendingScore: number;
    reasoningFactors: string[];
}

/**
 * Gemini AI Service for Campus Flow
 * Provides AI-powered features for event management
 */
export class GeminiService {
    private model;
    private isAvailable: boolean;

    constructor() {
        this.isAvailable = !!genAI;
        if (genAI) {
            this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        }
    }

    /**
     * Check if Gemini API is available
     */
    isEnabled(): boolean {
        return this.isAvailable;
    }

    /**
     * Generate tags from event description
     */
    async generateTags(title: string, description: string): Promise<TagSuggestion> {
        if (!this.isAvailable || !this.model) {
            return this.fallbackTagGeneration(title, description);
        }

        try {
            const prompt = `Analyze this event and return a JSON object with suggested tags, category, and event type.

Event Title: ${title}
Event Description: ${description}

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "category": "one of: technology, culture, sports, academic, social, career, health",
  "eventType": "one of: hackathon, workshop, fest, competition, seminar, meetup, concert, exhibition",
  "confidence": 0.0 to 1.0
}`;

            const result = await this.model.generateContent(prompt);
            const response = result.response.text();

            // Parse JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    tags: parsed.tags || [],
                    category: parsed.category || 'general',
                    eventType: parsed.eventType || 'event',
                    confidence: parsed.confidence || 0.8
                };
            }

            return this.fallbackTagGeneration(title, description);
        } catch (error) {
            console.error('Gemini tag generation error:', error);
            return this.fallbackTagGeneration(title, description);
        }
    }

    /**
     * Generate short description from full description
     */
    async generateShortDescription(title: string, description: string): Promise<string> {
        if (!this.isAvailable || !this.model) {
            return description.slice(0, 100) + '...';
        }

        try {
            const prompt = `Create a compelling one-line description (max 100 chars) for this event:

Title: ${title}
Description: ${description}

Return ONLY the short description, no quotes or explanation.`;

            const result = await this.model.generateContent(prompt);
            const response = result.response.text().trim();
            return response.slice(0, 120);
        } catch (error) {
            console.error('Gemini short description error:', error);
            return description.slice(0, 100) + '...';
        }
    }

    /**
     * Enhance event with AI-generated content
     */
    async enhanceEvent(title: string, description: string): Promise<EventEnhancement> {
        const [tagResult, shortDesc] = await Promise.all([
            this.generateTags(title, description),
            this.generateShortDescription(title, description)
        ]);

        return {
            shortDescription: shortDesc,
            suggestedTags: tagResult.tags,
            suggestedCategory: tagResult.category,
            aiScore: tagResult.confidence
        };
    }

    /**
     * Calculate discovery scores for events (AI-powered ranking)
     */
    async rankEvents(events: { id: string; title: string; description: string; tags: string[]; startDate: string | null }[]): Promise<DiscoveryScore[]> {
        if (!this.isAvailable || !this.model || events.length === 0) {
            return this.fallbackRanking(events);
        }

        try {
            const eventSummaries = events.map((e, i) =>
                `${i + 1}. "${e.title}" - ${e.description?.slice(0, 100) || 'No description'} [Tags: ${e.tags.join(', ')}]`
            ).join('\n');

            const prompt = `Rank these campus events by relevance and trending potential for students.
Consider: timeliness, appeal, uniqueness, educational value.

Events:
${eventSummaries}

Return ONLY valid JSON array (no markdown):
[{"eventIndex": 1, "relevance": 0.0-1.0, "trending": 0.0-1.0, "factors": ["reason1", "reason2"]}]`;

            const result = await this.model.generateContent(prompt);
            const response = result.response.text();

            const jsonMatch = response.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return parsed.map((item: { eventIndex: number; relevance: number; trending: number; factors: string[] }) => ({
                    eventId: events[item.eventIndex - 1]?.id || '',
                    relevanceScore: item.relevance || 0.5,
                    trendingScore: item.trending || 0.5,
                    reasoningFactors: item.factors || []
                })).filter((s: DiscoveryScore) => s.eventId);
            }

            return this.fallbackRanking(events);
        } catch (error) {
            console.error('Gemini ranking error:', error);
            return this.fallbackRanking(events);
        }
    }

    /**
     * Fallback tag generation using keyword extraction
     */
    private fallbackTagGeneration(title: string, description: string): TagSuggestion {
        const text = `${title} ${description}`.toLowerCase();
        const keywords: Record<string, string[]> = {
            technology: ['code', 'hack', 'tech', 'programming', 'ai', 'ml', 'software', 'cyber', 'data', 'web'],
            culture: ['music', 'dance', 'art', 'drama', 'cultural', 'festival', 'performance', 'concert'],
            sports: ['sports', 'game', 'tournament', 'fitness', 'athletics', 'competition'],
            academic: ['workshop', 'seminar', 'lecture', 'research', 'study', 'academic', 'learning'],
            social: ['networking', 'meetup', 'social', 'community', 'connect'],
            career: ['career', 'job', 'placement', 'interview', 'internship', 'professional']
        };

        let bestCategory = 'general';
        let maxScore = 0;
        const foundTags: string[] = [];

        for (const [category, words] of Object.entries(keywords)) {
            const matches = words.filter(word => text.includes(word));
            if (matches.length > maxScore) {
                maxScore = matches.length;
                bestCategory = category;
            }
            foundTags.push(...matches);
        }

        const eventTypes: Record<string, string[]> = {
            hackathon: ['hackathon', 'hack', 'coding marathon'],
            workshop: ['workshop', 'hands-on', 'training'],
            fest: ['fest', 'festival', 'celebration'],
            seminar: ['seminar', 'lecture', 'talk']
        };

        let eventType = 'event';
        for (const [type, patterns] of Object.entries(eventTypes)) {
            if (patterns.some(p => text.includes(p))) {
                eventType = type;
                break;
            }
        }

        return {
            tags: [...new Set(foundTags)].slice(0, 5),
            category: bestCategory,
            eventType,
            confidence: 0.6
        };
    }

    /**
     * Fallback ranking based on date proximity
     */
    private fallbackRanking(events: { id: string; startDate: string | null }[]): DiscoveryScore[] {
        const now = new Date();
        return events.map(event => {
            const eventDate = event.startDate ? new Date(event.startDate) : now;
            const daysUntil = Math.max(0, (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            const relevance = Math.max(0.3, 1 - (daysUntil / 30)); // Higher if sooner

            return {
                eventId: event.id,
                relevanceScore: relevance,
                trendingScore: 0.5,
                reasoningFactors: ['date-based ranking']
            };
        });
    }
}

// Export singleton instance
export const gemini = new GeminiService();
