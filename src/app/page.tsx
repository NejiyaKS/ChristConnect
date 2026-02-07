import Link from 'next/link';
import { db, Event } from '@/lib/db';
import { gemini } from '@/lib/gemini';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'TBD';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function getEventTypeColor(type: string | null): string {
  const colors: Record<string, string> = {
    hackathon: 'badge-primary',
    fest: 'badge-accent',
    workshop: 'badge-success',
    competition: 'badge-warning',
    symposium: 'badge-primary',
  };
  return colors[type || ''] || 'badge-primary';
}

// AI-enhanced event type with ranking
interface RankedEvent extends Event {
  organization_name: string;
  aiRanking?: {
    relevanceScore: number;
    trendingScore: number;
    combinedScore: number;
    reasoningFactors: string[];
  };
}

async function getAIRankedEvents(): Promise<RankedEvent[]> {
  const events = db.getPublishedEvents();

  // Format for AI ranking
  const eventsForRanking = events.map(e => ({
    id: e.id,
    title: e.title,
    description: e.description || '',
    tags: e.tags,
    startDate: e.start_date
  }));

  // Get AI rankings
  const rankings = await gemini.rankEvents(eventsForRanking);
  const rankingMap = new Map(rankings.map(r => [r.eventId, r]));

  // Merge and sort
  return events.map(event => {
    const ranking = rankingMap.get(event.id);
    return {
      ...event,
      aiRanking: ranking ? {
        relevanceScore: ranking.relevanceScore,
        trendingScore: ranking.trendingScore,
        combinedScore: (ranking.relevanceScore * 0.6) + (ranking.trendingScore * 0.4),
        reasoningFactors: ranking.reasoningFactors
      } : undefined
    };
  }).sort((a, b) => (b.aiRanking?.combinedScore || 0.5) - (a.aiRanking?.combinedScore || 0.5));
}

export default async function HomePage() {
  const events = await getAIRankedEvents();
  const aiEnabled = gemini.isEnabled();

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <nav className="relative container py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-lg border-2 border-white/20">
              <Image
                src="/logo.jpeg"
                alt="ChristConnect Logo"
                fill
                className="object-cover"
                sizes="48px"
                priority
              />
            </div>
            <span className="text-2xl font-bold text-white">ChristConnect</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/discover" className="btn btn-secondary">
              🔍 Discover
            </Link>
          </div>
        </nav>

        <div className="relative container py-16 text-center text-white">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 animate-fade-in">
            Discover Campus Events
          </h1>
          <p className="text-xl md:text-2xl opacity-90 max-w-2xl mx-auto mb-4">
            Your unified hub for hackathons, fests, workshops, and everything happening on campus
          </p>

          {/* AI Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-2 mb-8">
            <span className="text-lg">{aiEnabled ? '🤖' : '📊'}</span>
            <span className="text-sm font-medium">
              {aiEnabled ? 'AI-Powered Discovery' : 'Smart Discovery'}
            </span>
          </div>

          {/* Quick Stats */}
          <div className="flex justify-center gap-8 mt-8">
            <div className="text-center">
              <div className="text-4xl font-bold">{events.length}</div>
              <div className="text-sm opacity-80">Active Events</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">3+</div>
              <div className="text-sm opacity-80">Organizations</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">∞</div>
              <div className="text-sm opacity-80">Opportunities</div>
            </div>
          </div>
        </div>
      </header>

      {/* Events Section */}
      <main className="bg-white py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                {aiEnabled ? '✨ AI-Ranked Events' : 'Upcoming Events'}
              </h2>
              <p className="text-gray-600 mt-1">
                {aiEnabled
                  ? 'Personalized recommendations powered by Gemini'
                  : 'Explore and register for events across campus'}
              </p>
            </div>
            <div className="flex gap-3">
              <button className="btn btn-secondary text-sm">
                📅 This Week
              </button>
              <button className="btn btn-secondary text-sm">
                🏷️ All Types
              </button>
            </div>
          </div>

          {/* Event Grid */}
          <div className="event-grid">
            {events.map((event, index) => {
              const isTrending = event.aiRanking && event.aiRanking.trendingScore > 0.7;
              const isTopPick = index === 0 && event.aiRanking;

              return (
                <Link
                  key={event.id}
                  href={`/events/${event.slug}`}
                  className={`card card-glow group relative ${isTopPick ? 'ring-2 ring-indigo-500' : ''}`}
                  style={{
                    animationDelay: `${index * 100}ms`,
                    borderColor: event.theme_config?.primaryColor || undefined
                  }}
                >
                  {/* AI Badges */}
                  {(isTrending || isTopPick) && (
                    <div className="absolute -top-2 -right-2 flex gap-1">
                      {isTopPick && (
                        <span className="bg-indigo-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                          ⭐ Top Pick
                        </span>
                      )}
                      {isTrending && !isTopPick && (
                        <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                          🔥 Trending
                        </span>
                      )}
                    </div>
                  )}

                  {/* Event Header */}
                  <div className="flex items-start justify-between mb-4 mt-2">
                    <span className={`badge ${getEventTypeColor(event.event_type)}`}>
                      {event.event_type || 'Event'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatDate(event.start_date)}
                    </span>
                  </div>

                  {/* Event Content */}
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors mb-2">
                    {event.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {event.short_description || event.description?.slice(0, 120)}
                  </p>

                  {/* Event Meta */}
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                    <span>📍 {event.location || 'TBD'}</span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {event.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                    {event.tags.length > 3 && (
                      <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">
                        +{event.tags.length - 3}
                      </span>
                    )}
                  </div>



                  {/* Organization */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-sm font-medium text-gray-700">
                      {event.organization_name}
                    </span>
                    <span className="text-primary font-semibold text-sm group-hover:translate-x-1 transition-transform">
                      View Details →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {events.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Events Yet</h3>
              <p className="text-gray-600">Check back soon for upcoming campus activities!</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-gray-200">
              <Image
                src="/logo.jpeg"
                alt="Logo"
                fill
                className="object-cover"
              />
            </div>
            <span className="text-xl font-bold">ChristConnect</span>
            {aiEnabled && (
              <span className="text-xs bg-indigo-500 px-2 py-1 rounded-full">Gemini AI</span>
            )}
          </div>
          <p className="text-gray-400 text-sm">
            Unifying campus activities • Built with ❤️ for students
          </p>
        </div>
      </footer>
    </div>
  );
}
