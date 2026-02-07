import fs from 'fs';
import path from 'path';

const dataPath = path.join(process.cwd(), 'data.json');

// Types
export type Organization = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  created_at: string;
};

export type ThemeConfig = {
  preset?: 'neon' | 'professional' | 'minimal' | 'festive' | 'custom';
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: string;
};

export type EnabledModules = {
  registration?: boolean;
  announcements?: boolean;
  schedule?: boolean;
  qr_checkin?: boolean;
  voting?: boolean;
  leaderboard?: boolean;
  team_formation?: boolean;
};

export type Event = {
  id: string;
  organization_id: string;
  title: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  event_type: string | null;
  status: 'draft' | 'published' | 'ongoing' | 'archived';
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  tags: string[];
  cover_image: string | null;
  theme_config: ThemeConfig;
  enabled_modules: EnabledModules;
  created_at: string;
  updated_at: string;
};

export type Registration = {
  id: string;
  event_id: string;
  user_name: string;
  user_email: string;
  user_type?: 'student' | 'faculty';
  department?: string;
  year?: string;
  designation?: string;
  phone?: string;
  status: 'registered' | 'waitlisted' | 'cancelled' | 'attended';
  registered_at: string;
  checked_in_at: string | null;
};

export type Announcement = {
  id: string;
  event_id: string;
  title: string;
  content: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  created_at: string;
};

interface Database {
  organizations: Organization[];
  events: Event[];
  registrations: Registration[];
  announcements: Announcement[];
}

// Sample Data
const initialData: Database = {
  organizations: [
    {
      id: 'org-1',
      name: 'Tech Club',
      slug: 'tech-club',
      description: 'The official technology club of the campus',
      logo_url: null,
      created_at: new Date().toISOString()
    },
    {
      id: 'org-2',
      name: 'Cultural Committee',
      slug: 'cultural-committee',
      description: 'Organizing cultural events and fests',
      logo_url: null,
      created_at: new Date().toISOString()
    }
  ],
  events: [
    {
      id: 'evt-1',
      organization_id: 'org-1',
      title: 'HackNight 2026',
      slug: 'hacknight-2026',
      description: 'A 24-hour coding marathon where developers build innovative solutions. Join us for an electrifying night of coding, networking, and prizes!',
      short_description: '24-hour coding marathon with exciting prizes',
      event_type: 'hackathon',
      status: 'published',
      start_date: '2026-02-15T18:00:00',
      end_date: '2026-02-16T18:00:00',
      location: 'Main Auditorium, Tech Block',
      tags: ['coding', 'hackathon', 'technology', 'innovation', 'prizes'],
      cover_image: null,
      theme_config: {
        preset: 'neon',
        primaryColor: '#00ff88',
        secondaryColor: '#ff00ff',
        backgroundColor: '#0a0a0a',
        textColor: '#ffffff',
        accentColor: '#00d4ff',
        fontFamily: 'Orbitron'
      },
      enabled_modules: { registration: true, announcements: true, schedule: true },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'evt-2',
      organization_id: 'org-2',
      title: 'Spring Cultural Fest',
      slug: 'spring-fest-2026',
      description: 'Annual cultural festival featuring music, dance, drama, and art. Three days of celebration showcasing talent from across departments.',
      short_description: 'Annual fest with music, dance, and drama',
      event_type: 'fest',
      status: 'published',
      start_date: '2026-03-01T10:00:00',
      end_date: '2026-03-03T22:00:00',
      location: 'Open Air Theatre',
      tags: ['culture', 'music', 'dance', 'art', 'festival'],
      cover_image: null,
      theme_config: {
        preset: 'professional',
        primaryColor: '#1e40af',
        secondaryColor: '#f8fafc',
        backgroundColor: '#ffffff',
        textColor: '#1e293b',
        accentColor: '#f59e0b',
        fontFamily: 'Inter'
      },
      enabled_modules: { registration: true, announcements: true },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'evt-3',
      organization_id: 'org-1',
      title: 'AI Workshop Series',
      slug: 'ai-workshop-2026',
      description: 'Learn the fundamentals of artificial intelligence and machine learning in this hands-on workshop series. Perfect for beginners!',
      short_description: 'Hands-on AI/ML workshop for beginners',
      event_type: 'workshop',
      status: 'published',
      start_date: '2026-02-20T14:00:00',
      end_date: '2026-02-20T18:00:00',
      location: 'Computer Lab 3, Tech Block',
      tags: ['AI', 'machine learning', 'workshop', 'technology', 'learning'],
      cover_image: null,
      theme_config: {
        preset: 'minimal',
        primaryColor: '#171717',
        secondaryColor: '#fafafa',
        backgroundColor: '#ffffff',
        textColor: '#171717',
        accentColor: '#737373',
        fontFamily: 'system-ui'
      },
      enabled_modules: { registration: true, announcements: true },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  registrations: [],
  announcements: [
    {
      id: 'ann-1',
      event_id: 'evt-1',
      title: 'Registrations Open!',
      content: 'Early bird registrations are now open. Limited seats available!',
      priority: 'high',
      created_at: new Date().toISOString()
    },
    {
      id: 'ann-2',
      event_id: 'evt-1',
      title: 'Venue Update',
      content: 'The event will be held in the newly renovated Main Auditorium.',
      priority: 'normal',
      created_at: new Date().toISOString()
    }
  ]
};

// Load or initialize database
function loadDb(): Database {
  try {
    if (fs.existsSync(dataPath)) {
      const data = fs.readFileSync(dataPath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading database:', error);
  }
  // Initialize with sample data
  saveDb(initialData);
  return initialData;
}

function saveDb(data: Database): void {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

// Database operations
class JsonDatabase {
  private data: Database;

  constructor() {
    this.data = loadDb();
  }

  // Refresh data from file (for hot-reload compatibility)
  private refresh(): void {
    this.data = loadDb();
  }

  // Organizations
  getAllOrganizations(): Organization[] {
    this.refresh();
    return this.data.organizations;
  }

  getOrganizationById(id: string): Organization | undefined {
    return this.data.organizations.find(o => o.id === id);
  }

  // Events
  getAllEvents(): (Event & { organization_name: string })[] {
    this.refresh();
    return this.data.events.map(event => ({
      ...event,
      organization_name: this.getOrganizationById(event.organization_id)?.name || 'Unknown'
    }));
  }

  getPublishedEvents(): (Event & { organization_name: string })[] {
    return this.getAllEvents().filter(e => e.status === 'published');
  }

  getEventBySlug(slug: string): (Event & { organization_name: string }) | undefined {
    this.refresh();
    const event = this.data.events.find(e => e.slug === slug);
    if (!event) return undefined;
    return {
      ...event,
      organization_name: this.getOrganizationById(event.organization_id)?.name || 'Unknown'
    };
  }

  getEventById(id: string): Event | undefined {
    return this.data.events.find(e => e.id === id);
  }

  createEvent(event: Omit<Event, 'created_at' | 'updated_at'>): Event {
    const newEvent: Event = {
      ...event,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.data.events.push(newEvent);
    saveDb(this.data);
    return newEvent;
  }

  updateEventStatus(id: string, status: Event['status']): boolean {
    const event = this.data.events.find(e => e.id === id);
    if (!event) return false;
    event.status = status;
    event.updated_at = new Date().toISOString();
    saveDb(this.data);
    return true;
  }

  // Registrations
  getRegistrationsByEventId(eventId: string): Registration[] {
    return this.data.registrations.filter(r => r.event_id === eventId);
  }

  getRegistrationByEmail(eventId: string, email: string): Registration | undefined {
    return this.data.registrations.find(r => r.event_id === eventId && r.user_email === email);
  }

  createRegistration(registration: Registration): Registration {
    this.data.registrations.push(registration);
    saveDb(this.data);
    return registration;
  }

  getRegistrationCount(eventId: string): number {
    return this.data.registrations.filter(r => r.event_id === eventId).length;
  }

  // Announcements
  getAnnouncementsByEventId(eventId: string): Announcement[] {
    return this.data.announcements
      .filter(a => a.event_id === eventId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  createAnnouncement(announcement: Announcement): Announcement {
    this.data.announcements.push(announcement);
    saveDb(this.data);
    return announcement;
  }

  // Stats
  getStats() {
    return {
      events: this.data.events.length,
      registrations: this.data.registrations.length,
      organizations: this.data.organizations.length
    };
  }
}

// Export singleton instance
export const db = new JsonDatabase();
