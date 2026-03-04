import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, Plus } from "lucide-react";
import { EventCard } from "#/components/organizer/EventCard";
import { NewEventCard } from "#/components/organizer/NewEventCard";
import { useState } from "react";
import type { EventListItem, EventStatus } from "#/types/organizer";

export const Route = createFileRoute("/_authed/organizer/events/")({
  component: RouteComponent,
});

// Mock data - will be replaced with real data from API
const mockEvents: EventListItem[] = [
  {
    id: 1,
    name: "Bénin Music Awards 2026",
    emoji: "🎵",
    status: "live",
    slug: "benin-music-awards-2026",
    categories: 5,
    nominees: 18,
    location: "Cotonou",
    votes: 4821,
    revenue: 342000,
    daysRemaining: 12,
    progress: 62,
    closingDate: "25 mars 2026",
    bannerGradient: "music",
  },
  {
    id: 2,
    name: "Festival Culturel Cotonou",
    emoji: "🎭",
    status: "draft",
    slug: "festival-culturel-cotonou",
    categories: 2,
    nominees: 6,
    location: "Cotonou",
    votes: 0,
    revenue: 0,
    daysRemaining: 0,
    progress: 0,
    closingDate: null,
    bannerGradient: "culture",
  },
  {
    id: 3,
    name: "Fashion Week Bénin 2025",
    emoji: "👗",
    status: "closed",
    slug: "fashion-week-benin-2025",
    categories: 4,
    nominees: 14,
    location: "Porto-Novo",
    votes: 12490,
    revenue: 890000,
    daysRemaining: 0,
    progress: 100,
    closingDate: "10 déc. 2025",
    bannerGradient: "fashion",
  },
];

type FilterTab = "all" | EventStatus;

function RouteComponent() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEvents = mockEvents.filter((event) => {
    // Filter by status
    if (activeFilter !== "all" && event.status !== activeFilter) {
      return false;
    }
    // Filter by search query
    if (
      searchQuery &&
      !event.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const liveCount = mockEvents.filter((e) => e.status === "live").length;

  return (
    <div className='h-full flex flex-col'>
      {/* Topbar */}
      <div className='flex items-center justify-between px-6 py-3.5 border-b border-(--border-primary) bg-(--bg-primary) flex-shrink-0'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-[15px] font-bold text-(--text-primary)'>
            Mes événements
          </h1>
          <p className='text-[11px] text-(--text-secondary)'>
            {mockEvents.length} événements · {liveCount} live
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            className='px-3.5 py-2 rounded border border-(--border-primary) text-(--text-primary) text-xs font-semibold hover:bg-(--hover-bg) transition-colors'
          >
            Filtrer
          </button>
          <button
            type='button'
            className='px-4 py-2 rounded bg-crownd-blue text-white text-xs font-bold tracking-wide hover:bg-crownd-blue-light transition-colors flex items-center gap-2'
            onClick={() => {
              navigate({
                to: "/organizer/events/new",
              });
            }}
          >
            <Plus className='w-3.5 h-3.5' />
            Nouvel événement
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto px-6 py-5 bg-(--bg-app)'>
        {/* Filter bar */}
        <div className='flex items-center gap-2.5 mb-5'>
          {/* Search box */}
          <div className='flex-1 flex items-center gap-2 px-3.5 py-2 rounded-lg border border-(--border-primary) bg-(--bg-primary)'>
            <Search className='w-3.5 h-3.5 opacity-40' />
            <input
              type='text'
              placeholder='Rechercher un événement...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='flex-1 bg-transparent border-none outline-none text-sm font-medium text-(--text-primary) placeholder:text-(--text-tertiary)'
            />
          </div>

          {/* Filter tabs */}
          <div className='flex gap-0.5'>
            <button
              type='button'
              onClick={() => setActiveFilter("all")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                activeFilter === "all"
                  ? "bg-(--crownd-blue-dim) text-crownd-blue border-crownd-blue-border"
                  : "border-transparent text-(--text-secondary) hover:bg-(--bg-secondary) hover:text-(--text-primary)"
              }`}
            >
              Tous
            </button>
            <button
              type='button'
              onClick={() => setActiveFilter("live")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                activeFilter === "live"
                  ? "bg-(--crownd-blue-dim) text-crownd-blue border-crownd-blue-border"
                  : "border-transparent text-(--text-secondary) hover:bg-(--bg-secondary) hover:text-(--text-primary)"
              }`}
            >
              Live
            </button>
            <button
              type='button'
              onClick={() => setActiveFilter("draft")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                activeFilter === "draft"
                  ? "bg-(--crownd-blue-dim) text-crownd-blue border-crownd-blue-border"
                  : "border-transparent text-(--text-secondary) hover:bg-(--bg-secondary) hover:text-(--text-primary)"
              }`}
            >
              Brouillon
            </button>
            <button
              type='button'
              onClick={() => setActiveFilter("closed")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border ${
                activeFilter === "closed"
                  ? "bg-(--crownd-blue-dim) text-crownd-blue border-crownd-blue-border"
                  : "border-transparent text-(--text-secondary) hover:bg-(--bg-secondary) hover:text-(--text-primary)"
              }`}
            >
              Clôturés
            </button>
          </div>
        </div>

        {/* Events grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5'>
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
          <NewEventCard />
        </div>
      </div>
    </div>
  );
}
