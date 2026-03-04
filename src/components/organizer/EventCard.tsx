import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

type EventStatus = "live" | "draft" | "closed";

interface Event {
  id: number;
  name: string;
  emoji: string;
  status: EventStatus;
  categories: number;
  nominees: number;
  location: string;
  votes: number;
  revenue: number;
  daysRemaining: number;
  progress: number;
  closingDate: string | null;
  bannerGradient: "music" | "culture" | "fashion";
}

interface EventCardProps {
  event: Event;
}

const gradientStyles = {
  music: "linear-gradient(135deg, #0D1117 0%, #1a2040 60%, #0d2040 100%)",
  culture: "linear-gradient(135deg, #0D1117 0%, #1a2820 60%, #0d2018 100%)",
  fashion: "linear-gradient(135deg, #0D1117 0%, #251a30 60%, #1a0d28 100%)",
};

const statusConfig = {
  live: {
    label: "Live",
    className: "bg-crownd-green-dim text-crownd-green border-[#22C55E]/20",
  },
  draft: {
    label: "Brouillon",
    className: "bg-white/5 text-(--text-tertiary)",
  },
  closed: {
    label: "Clôturé",
    className: "bg-crownd-amber-dim text-crownd-amber border-[#F59E0B]/20",
  },
};

const formatNumber = (num: number): string => {
  if (num >= 1000) {
    return `${Math.floor(num / 1000)}K`;
  }
  return num.toString();
};

const formatFCFA = (amount: number): string => {
  if (amount >= 1000) {
    return `${Math.floor(amount / 1000)}K`;
  }
  return amount.toString();
};

export function EventCard({ event }: EventCardProps) {
  const statusStyle = statusConfig[event.status];

  const actionText =
    event.status === "draft"
      ? "Continuer"
      : event.status === "closed"
        ? "Résultats"
        : "Gérer";

  return (
    <Link
      to='/organizer/events/details/$eventId'
      params={{ eventId: event.id.toString() }}
      className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden cursor-pointer transition-all hover:border-(--border-secondary) hover:-translate-y-0.5 shadow-sm hover:shadow-md flex flex-col'
    >
      {/* Banner */}
      <div className='h-[90px] relative overflow-hidden flex items-end p-3.5'>
        {/* Background gradient */}
        <div
          className='absolute inset-0'
          style={{ background: gradientStyles[event.bannerGradient] }}
        />

        {/* Noise texture */}
        <div
          className='absolute inset-0 opacity-[0.06]'
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
          }}
        />

        {/* Emoji */}
        <span className='text-[28px] relative z-10'>{event.emoji}</span>

        {/* Status badge */}
        <div
          className={`absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 text-[9px] font-bold tracking-wider uppercase px-2 py-1 rounded-md border ${statusStyle.className}`}
        >
          <span className='w-1.5 h-1.5 rounded-full bg-current' />
          {statusStyle.label}
        </div>
      </div>

      {/* Body */}
      <div className='p-3.5 flex-1 flex flex-col'>
        {/* Title & meta */}
        <h3 className='font-display text-[17px] font-semibold tracking-tight mb-0.5 leading-tight text-(--text-primary)'>
          {event.name}
        </h3>
        <p className='text-[11px] text-(--text-secondary) mb-3'>
          {event.categories} catégories · {event.nominees} nominés ·{" "}
          {event.location}
        </p>

        {/* Stats */}
        <div className='grid grid-cols-3 gap-1.5 mb-3.5'>
          <div className='p-2 rounded-md bg-(--bg-secondary) text-center'>
            <span
              className={`text-[15px] font-extrabold block leading-none mb-0.5 ${
                event.status === "draft"
                  ? "text-(--text-primary)"
                  : "text-crownd-blue"
              }`}
            >
              {event.status === "draft" ? "—" : formatNumber(event.votes)}
            </span>
            <span className='text-[9px] uppercase tracking-wider font-semibold text-(--text-tertiary)'>
              Votes
            </span>
          </div>
          <div className='p-2 rounded-md bg-(--bg-secondary) text-center'>
            <span
              className={`text-[15px] font-extrabold block leading-none mb-0.5 ${
                event.status === "draft"
                  ? "text-(--text-primary)"
                  : "text-crownd-green"
              }`}
            >
              {event.status === "draft" ? "—" : formatFCFA(event.revenue)}
            </span>
            <span className='text-[9px] uppercase tracking-wider font-semibold text-(--text-tertiary)'>
              FCFA
            </span>
          </div>
          <div className='p-2 rounded-md bg-(--bg-secondary) text-center'>
            <span className='text-[15px] font-extrabold block leading-none mb-0.5 text-(--text-primary)'>
              {event.status === "draft" ? "—" : `${event.daysRemaining}j`}
            </span>
            <span className='text-[9px] uppercase tracking-wider font-semibold text-(--text-tertiary)'>
              Restants
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className='mb-3.5'>
          <div className='flex justify-between text-[11px] mb-1.5'>
            <span className='text-(--text-secondary)'>Progression</span>
            <span
              className={`font-semibold ${
                event.status === "draft"
                  ? "text-(--text-tertiary)"
                  : "text-crownd-blue"
              }`}
            >
              {event.status === "draft" ? "—" : `${event.progress}%`}
            </span>
          </div>
          <div className='h-[3px] rounded-sm overflow-hidden bg-(--bg-tertiary)'>
            <div
              className={`h-full rounded-sm ${
                event.status === "closed" ? "bg-crownd-amber" : "bg-crownd-blue"
              }`}
              style={{ width: `${event.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className='flex items-center justify-between px-3.5 py-2.5 border-t border-(--border-primary)'>
        <span className='text-[11px] text-(--text-secondary)'>
          {event.closingDate
            ? event.status === "closed"
              ? `Clôturé le ${event.closingDate}`
              : `Clôture le ${event.closingDate}`
            : "Date non définie"}
        </span>
        <span className='text-[11px] font-bold text-crownd-blue flex items-center gap-1'>
          {actionText}
          <ArrowRight className='w-3 h-3' />
        </span>
      </div>
    </Link>
  );
}
