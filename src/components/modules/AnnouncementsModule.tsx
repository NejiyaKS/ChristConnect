import { Announcement, ThemeConfig } from '@/lib/db';

interface AnnouncementsModuleProps {
    announcements: Announcement[];
    themeConfig: ThemeConfig;
}

function getPriorityStyles(priority: string) {
    const styles: Record<string, { bg: string; border: string; icon: string }> = {
        urgent: { bg: 'bg-red-50', border: 'border-l-red-500', icon: '🚨' },
        high: { bg: 'bg-orange-50', border: 'border-l-orange-500', icon: '⚠️' },
        normal: { bg: 'bg-blue-50', border: 'border-l-blue-500', icon: '📢' },
        low: { bg: 'bg-gray-50', border: 'border-l-gray-400', icon: '💬' }
    };
    return styles[priority] || styles.normal;
}

function formatRelativeTime(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function AnnouncementsModule({ announcements, themeConfig }: AnnouncementsModuleProps) {
    if (announcements.length === 0) {
        return null;
    }

    return (
        <section className="card">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <span>📢</span>
                    Announcements
                </h2>
                <span
                    className="badge"
                    style={{
                        backgroundColor: `${themeConfig.primaryColor}20`,
                        color: themeConfig.primaryColor
                    }}
                >
                    {announcements.length} updates
                </span>
            </div>

            <div className="space-y-4">
                {announcements.map((announcement, index) => {
                    const priority = getPriorityStyles(announcement.priority);
                    return (
                        <div
                            key={announcement.id}
                            className={`
                p-4 rounded-lg border-l-4 
                ${priority.bg} ${priority.border}
                animate-fade-in
              `}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">{priority.icon}</span>
                                    <h3 className="font-semibold text-gray-900">{announcement.title}</h3>
                                </div>
                                <span className="text-xs text-gray-500">
                                    {formatRelativeTime(announcement.created_at)}
                                </span>
                            </div>
                            <p className="text-gray-700 mt-2 ml-7">
                                {announcement.content}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
