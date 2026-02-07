import { db } from '@/lib/db';
import { ThemeWrapper } from '@/components/theme/ThemeWrapper';
import { RegistrationModule } from '@/components/modules/RegistrationModule';
import { AnnouncementsModule } from '@/components/modules/AnnouncementsModule';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ slug: string }>;
}

function formatDateTime(dateStr: string | null): { date: string; time: string } {
    if (!dateStr) return { date: 'TBD', time: '' };
    const date = new Date(dateStr);
    return {
        date: date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
        time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    };
}

export default async function EventPage({ params }: PageProps) {
    const { slug } = await params;
    const event = db.getEventBySlug(slug);

    if (!event) {
        notFound();
    }

    const registrations = db.getRegistrationsByEventId(event.id);
    const announcements = db.getAnnouncementsByEventId(event.id);
    const themeConfig = event.theme_config;
    const enabledModules = event.enabled_modules;

    const startDateTime = formatDateTime(event.start_date);
    const endDateTime = formatDateTime(event.end_date);

    return (
        <ThemeWrapper themeConfig={themeConfig}>
            <div className="min-h-screen">
                {/* Navigation */}
                <nav className="sticky top-0 z-50 backdrop-blur-lg bg-[var(--theme-background)]/80 border-b border-[var(--theme-border)]">
                    <div className="container py-4 flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                            <span className="text-xl">←</span>
                            <span className="font-semibold">Back to Events</span>
                        </Link>
                    </div>
                </nav>

                {/* Hero Section */}
                <header
                    className="relative pt-16 pb-24 mb-10 overflow-hidden"
                    style={{
                        background: `linear-gradient(135deg, ${themeConfig.primaryColor || '#667eea'} 0%, ${themeConfig.accentColor || '#764ba2'} 100%)`
                    }}
                >
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="relative container text-white">
                        <div className="max-w-3xl">
                            <p className="text-lg opacity-90 mb-2">{event.organization_name}</p>
                            <h1 className="text-5xl md:text-6xl font-extrabold mb-6">
                                {event.title}
                            </h1>
                            <p className="text-xl opacity-90 mb-8">
                                {event.short_description}
                            </p>

                            {/* Event Details */}
                            <div className="flex flex-wrap gap-6 text-lg">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">📅</span>
                                    <div>
                                        <div className="font-semibold">{startDateTime.date}</div>
                                        <div className="opacity-80 text-sm">{startDateTime.time} - {endDateTime.time}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">📍</span>
                                    <div>
                                        <div className="font-semibold">{event.location}</div>
                                        <div className="opacity-80 text-sm">Venue</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">👥</span>
                                    <div>
                                        <div className="font-semibold">{registrations.length}</div>
                                        <div className="opacity-80 text-sm">Registered</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="container mt-12 pt-12 pb-16">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Main Column */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* About */}
                            <section className="card">
                                <h2 className="text-2xl font-bold mb-4">About This Event</h2>
                                <p className="text-[var(--theme-muted)] leading-relaxed whitespace-pre-wrap">
                                    {event.description}
                                </p>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-[var(--theme-border)]">
                                    {event.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-3 py-1.5 rounded-full text-sm font-medium"
                                            style={{
                                                backgroundColor: `${themeConfig.primaryColor}20`,
                                                color: themeConfig.primaryColor
                                            }}
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </section>

                            {/* Announcements Module */}
                            {enabledModules.announcements && (
                                <AnnouncementsModule
                                    announcements={announcements}
                                    themeConfig={themeConfig}
                                />
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Registration Module */}
                            {enabledModules.registration && (
                                <RegistrationModule
                                    eventId={event.id}
                                    eventSlug={event.slug}
                                    registrationCount={registrations.length}
                                    themeConfig={themeConfig}
                                />
                            )}

                            {/* Quick Info Card */}
                            <div className="card">
                                <h3 className="font-bold mb-4">Event Details</h3>
                                <div className="space-y-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-[var(--theme-muted)]">Type</span>
                                        <span className="font-medium capitalize">{event.event_type}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[var(--theme-muted)]">Status</span>
                                        <span className="font-medium capitalize">{event.status}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[var(--theme-muted)]">Organizer</span>
                                        <span className="font-medium">{event.organization_name}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Share Card */}
                            <div className="card">
                                <h3 className="font-bold text-gray-900 mb-4">Share This Event</h3>
                                <div className="flex justify-center gap-4">
                                    <button
                                        className="w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                                        style={{ backgroundColor: '#1DA1F2' }}
                                        title="Share on Twitter"
                                    >
                                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                                        </svg>
                                    </button>
                                    <button
                                        className="w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                                        style={{ backgroundColor: '#25D366' }}
                                        title="Share on WhatsApp"
                                    >
                                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                        </svg>
                                    </button>
                                    <button
                                        className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center hover:scale-110 transition-transform"
                                        title="Copy Link"
                                    >
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="border-t border-[var(--theme-border)] py-8 mt-12">
                    <div className="container text-center">
                        <div className="flex items-center justify-center gap-2 text-[var(--theme-muted)] text-sm">
                            <span>Powered by</span>
                            <div className="flex items-center gap-1.5 font-semibold">
                                <div className="relative w-5 h-5 rounded overflow-hidden">
                                    <Image
                                        src="/logo.jpeg"
                                        alt="Logo"
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                ChristConnect
                            </div>
                            <span>• {event.organization_name}</span>
                        </div>
                    </div>
                </footer>
            </div>
        </ThemeWrapper>
    );
}
