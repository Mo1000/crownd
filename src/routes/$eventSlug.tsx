import { ErrorState, LoadingState } from "#/components/states";
import { queryKeys } from "#/lib/query-keys";
import { getPublicEventBySlug } from "#/services/public/event.public.api";
import { castFreeVote } from "#/services/public/vote.public.api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Crown,
  Loader2,
  Share2,
} from "lucide-react";
import moment from "moment";
import * as React from "react";

moment.locale("fr");

// ─── constants ────────────────────────────────────────────────
const HERO_BG =
  "linear-gradient(145deg, #080e1c 0%, #111d38 50%, #0e1830 100%)";
const NOISE_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const DOTS_BG =
  "radial-gradient(circle, rgba(255,255,255,.8) 1px, transparent 1px)";
const VOTE_PACKS = [5, 10, 20, 50];

// ─── types ────────────────────────────────────────────────────
type EventData = Awaited<ReturnType<typeof getPublicEventBySlug>>;
type PublicEvent = EventData["event"];
type Category = EventData["categories"][0];
type Nominee = Category["nominees"][0];

// ─── route ────────────────────────────────────────────────────
export const Route = createFileRoute("/$eventSlug")({
  component: EventDetailPage,
  errorComponent: () => <ErrorState />,
  pendingComponent: LoadingState,
  notFoundComponent: () => (
    <div className='min-h-screen bg-[#F4F4F2] flex flex-col items-center justify-center gap-4'>
      <Crown className='w-16 h-16 text-gray-300' />
      <p className='text-xl font-semibold text-[#0A0A0A]'>
        Événement introuvable
      </p>
      <Link to='/' className='text-sm text-[#1A6BFF] hover:underline'>
        ← Retour aux événements
      </Link>
    </div>
  ),
});

function EventDetailPage() {
  const { eventSlug } = Route.useParams();
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<
    string | null
  >(null);

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.public.eventBySlug(eventSlug),
    queryFn: () => getPublicEventBySlug({ data: { slug: eventSlug } }),
    retry: false,
  });

  if (isLoading) return <LoadingState />;
  if (error || !data) throw notFound();

  const { event, categories } = data;
  const selectedCategory = selectedCategoryId
    ? (categories.find((c) => c.id === selectedCategoryId) ?? null)
    : null;

  const totalVotes = categories
    .flatMap((c) => c.nominees)
    .reduce((sum, n) => sum + n.voteCount, 0);
  const totalNominees = categories.reduce(
    (sum, c) => sum + c.nominees.length,
    0,
  );
  const daysRemaining = Math.max(
    0,
    moment(event.votingCloseAt).diff(moment(), "days"),
  );
  const isActive = event.status === "active";

  const handleShare = () => {
    if (navigator.share) {
      void navigator.share({ title: event.name, url: window.location.href });
    } else {
      void navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div
      className='min-h-screen bg-[#F4F4F2]'
      style={{ fontFamily: "'Syne', sans-serif" }}
    >
      {/* ── Nav ── */}
      <nav
        className='sticky top-0 z-50 flex items-center justify-between px-5'
        style={{
          background: "#fff",
          borderBottom: "1px solid rgba(0,0,0,.07)",
          padding: "14px 20px",
        }}
      >
        <Link
          to='/'
          className="font-['Cormorant_Garamond'] text-lg font-light text-[#0A0A0A]"
        >
          Crow
          <em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
        </Link>
        <button
          type='button'
          onClick={handleShare}
          className='flex items-center gap-1.5 text-xs font-bold text-[#1A6BFF] px-3 py-1.5 rounded-md border cursor-pointer'
          style={{
            borderColor: "rgba(26,107,255,.20)",
            background: "rgba(26,107,255,.08)",
          }}
        >
          <Share2 className='w-3.5 h-3.5' />
          Partager
        </button>
      </nav>

      {selectedCategory ? (
        <NomineesView
          event={event}
          category={selectedCategory}
          daysRemaining={daysRemaining}
          onBack={() => setSelectedCategoryId(null)}
        />
      ) : (
        <EventView
          event={event}
          categories={categories}
          totalVotes={totalVotes}
          totalNominees={totalNominees}
          daysRemaining={daysRemaining}
          isActive={isActive}
          onSelectCategory={setSelectedCategoryId}
        />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// STEP 1 — EVENT OVERVIEW
// ══════════════════════════════════════════════════════════════
function EventView({
  event,
  categories,
  totalVotes,
  totalNominees,
  daysRemaining,
  isActive,
  onSelectCategory,
}: {
  event: PublicEvent;
  categories: Category[];
  totalVotes: number;
  totalNominees: number;
  daysRemaining: number;
  isActive: boolean;
  onSelectCategory: (id: string) => void;
}) {
  return (
    <>
      {/* ── Hero ── */}
      <div
        className='relative overflow-hidden md:h-[280px] h-[200px] flex flex-col justify-end'
        style={{ background: HERO_BG }}
      >
        {event.bannerUrl && (
          <img
            src={event.bannerUrl}
            alt=''
            className='absolute inset-0 w-full h-full object-cover opacity-30'
          />
        )}
        {/* noise overlay */}
        <div
          className='absolute inset-0 opacity-[0.06]'
          style={{ backgroundImage: NOISE_BG }}
        />
        {/* dot pattern */}
        <div
          className='absolute inset-0 opacity-[0.06]'
          style={{
            backgroundImage: DOTS_BG,
            backgroundSize: "18px 18px",
          }}
        />
        {/* gradient vignette */}
        <div
          className='absolute inset-0'
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 60%)",
          }}
        />

        {/* Mobile content */}
        <div className='relative z-10 p-5 md:hidden'>
          {isActive && (
            <div
              className='inline-flex items-center gap-1.5 text-[9px] font-bold tracking-[.8px] uppercase mb-2 px-2.5 py-1 rounded-sm'
              style={{
                background: "rgba(34,197,94,.12)",
                color: "#22C55E",
                border: "1px solid rgba(34,197,94,.25)",
                backdropFilter: "blur(8px)",
              }}
            >
              <PulseDot />
              Votes ouverts
            </div>
          )}
          <h1
            className='text-[28px] font-semibold leading-[1.1] text-white mb-1.5'
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              letterSpacing: "-0.8px",
            }}
          >
            {event.name}
          </h1>
          <p className='text-[11px] text-white/55'>
            {event.location && `${event.location} · `}
            Clôture {moment(event.votingCloseAt).format("D MMM YYYY")}
          </p>
        </div>

        {/* Desktop content */}
        <div className='relative z-10 p-8 hidden md:block max-w-2xl'>
          {isActive && (
            <div
              className='inline-flex items-center gap-1.5 text-[9px] font-bold tracking-[1px] uppercase mb-3 px-2.5 py-1 rounded-sm'
              style={{
                background: "rgba(34,197,94,.12)",
                color: "#22C55E",
                border: "1px solid rgba(34,197,94,.25)",
                backdropFilter: "blur(8px)",
              }}
            >
              <PulseDot />
              Votes ouverts
            </div>
          )}
          <h1
            className='text-[42px] font-semibold text-white leading-[1.0] mb-2.5'
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              letterSpacing: "-1.5px",
            }}
          >
            {event.name}
          </h1>
          <p className='text-[12px] text-white/50'>
            {[
              event.location,
              event.location &&
                `Clôture le ${moment(event.votingCloseAt).format("D MMM YYYY")}`,
              event.ceremonyAt &&
                `Cérémonie le ${moment(event.ceremonyAt).format("D MMM")}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>

      {/* ── Stats strip (mobile: 3-col) ── */}
      <div
        className='grid grid-cols-3 md:hidden'
        style={{
          background: "#fff",
          borderBottom: "1px solid rgba(0,0,0,.07)",
        }}
      >
        <StatCell
          value={totalVotes.toLocaleString("fr-FR")}
          label='Votes'
          color='#1A6BFF'
        />
        <StatCell
          value={String(categories.length)}
          label='Catégories'
          color='#0A0A0A'
          divider
        />
        <StatCell
          value={isActive ? `${daysRemaining}j` : "—"}
          label='Restants'
          color={isActive ? "#0A0A0A" : "#999"}
          divider
        />
      </div>

      {/* ── Stats bar (desktop) ── */}
      <div
        className='hidden md:flex items-center px-10'
        style={{
          background: "#fff",
          borderBottom: "1px solid rgba(0,0,0,.07)",
        }}
      >
        <DeskStat
          emoji='🗳'
          value={totalVotes.toLocaleString("fr-FR")}
          label='Votes enregistrés'
          color='#1A6BFF'
        />
        <DeskStat
          emoji='▦'
          value={String(categories.length)}
          label='Catégories actives'
          color='#0A0A0A'
        />
        <DeskStat
          emoji='◯'
          value={String(totalNominees)}
          label='Nominés au total'
          color='#0A0A0A'
        />
        {isActive && (
          <DeskStat
            emoji='⏳'
            value={`${daysRemaining}j`}
            label='Avant clôture'
            color='#F59E0B'
          />
        )}
      </div>

      {/* ── Main layout ── */}
      <div className='md:grid md:grid-cols-[1fr_300px]'>
        {/* ── Categories ── */}
        <div className='md:border-r md:border-black/7'>
          {/* Section header */}
          <div className='flex items-center justify-between px-5 pt-4 pb-2.5 md:px-10 md:pt-7 md:pb-4'>
            <span
              className='text-[11px] font-semibold tracking-[3px] uppercase'
              style={{ color: "#999" }}
            >
              Catégories en compétition
            </span>
            <span
              className='text-[10px] font-bold px-2 py-0.5 rounded-full'
              style={{
                color: "#1A6BFF",
                background: "rgba(26,107,255,.08)",
                border: "1px solid rgba(26,107,255,.20)",
              }}
            >
              {categories.length} actives
            </span>
          </div>

          {/* Mobile: list */}
          <div className='px-4 pb-24 flex flex-col gap-2.5 md:hidden'>
            {categories.map((cat) => (
              <MobileCategoryCard
                key={cat.id}
                cat={cat}
                totalEventVotes={totalVotes}
                onClick={() => onSelectCategory(cat.id)}
              />
            ))}
          </div>

          {/* Desktop: grid */}
          <div className='hidden md:grid md:grid-cols-2 gap-3 px-10 pb-10'>
            {categories.map((cat) => (
              <DesktopCategoryCard
                key={cat.id}
                cat={cat}
                totalEventVotes={totalVotes}
                onClick={() => onSelectCategory(cat.id)}
              />
            ))}
          </div>
        </div>

        {/* ── Desktop sidebar ── */}
        <aside className='hidden md:block p-6 bg-white'>
          <div className='mb-6'>
            <p
              className='text-[11px] font-bold tracking-[2px] uppercase mb-3'
              style={{ color: "#999" }}
            >
              À propos
            </p>
            {[
              event.location && {
                icon: "📍",
                label: "Lieu",
                val: event.location,
              },
              {
                icon: "🗳",
                label: "Clôture votes",
                val: moment(event.votingCloseAt).format("D MMM YYYY"),
              },
              event.ceremonyAt && {
                icon: "🏆",
                label: "Cérémonie",
                val: moment(event.ceremonyAt).format("D MMM YYYY"),
              },
              {
                icon: "◯",
                label: "Nominés",
                val: `${categories.reduce((s, c) => s + c.nominees.length, 0)} au total`,
              },
              {
                icon: "⚙",
                label: "Résultats",
                val: event.allowPublicResults ? "En direct" : "Après clôture",
              },
            ]
              .filter(Boolean)
              .map(
                (item) =>
                  item && (
                    <div
                      key={item.label}
                      className='flex items-center gap-2.5 py-2 text-[13px]'
                      style={{ borderBottom: "1px solid rgba(0,0,0,.05)" }}
                    >
                      <span
                        className='w-5 text-center text-sm'
                        style={{ color: "#999" }}
                      >
                        {item.icon}
                      </span>
                      <span
                        className='flex-1 text-[12px]'
                        style={{ color: "#999" }}
                      >
                        {item.label}
                      </span>
                      <span className='font-semibold text-[#0A0A0A]'>
                        {item.val}
                      </span>
                    </div>
                  ),
              )}
          </div>

          <div>
            <p
              className='text-[11px] font-bold tracking-[2px] uppercase mb-3'
              style={{ color: "#999" }}
            >
              Partager l'événement
            </p>
            <div
              className='flex items-center gap-2 px-3 py-2.5 rounded-lg mb-2.5 text-[11px]'
              style={{
                background: "#F7F7F5",
                border: "1px solid rgba(0,0,0,.07)",
              }}
            >
              <span className='flex-1' style={{ color: "#999" }}>
                crownd.io/
                <em className='not-italic font-semibold text-[#1A6BFF]'>
                  {event.slug}
                </em>
              </span>
              <button
                type='button'
                onClick={() =>
                  navigator.clipboard.writeText(window.location.href)
                }
                className='text-[10px] font-bold px-2 py-1 rounded cursor-pointer'
                style={{
                  color: "#1A6BFF",
                  background: "rgba(26,107,255,.08)",
                  border: "1px solid rgba(26,107,255,.20)",
                  whiteSpace: "nowrap",
                }}
              >
                Copier
              </button>
            </div>
            <div className='flex gap-2'>
              {["💬 WhatsApp", "📘 Facebook"].map((label) => (
                <button
                  key={label}
                  type='button'
                  className='flex-1 py-2 rounded-md text-[11px] font-semibold cursor-pointer transition-colors hover:bg-gray-50'
                  style={{
                    border: "1px solid rgba(0,0,0,.07)",
                    color: "#555",
                    background: "transparent",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* ── Mobile sticky bottom bar ── */}
      {isActive && (
        <div
          className='md:hidden fixed bottom-0 inset-x-0 z-40 flex items-center justify-between gap-3 px-4 py-3'
          style={{
            background: "rgba(255,255,255,.95)",
            backdropFilter: "blur(10px)",
            borderTop: "1px solid rgba(0,0,0,.07)",
          }}
        >
          <div>
            {event.ceremonyAt && (
              <p className='text-[10px] font-medium' style={{ color: "#999" }}>
                Cérémonie le {moment(event.ceremonyAt).format("D MMM YYYY")}
              </p>
            )}
            <p className='text-[13px] font-bold text-[#0A0A0A]'>
              Voter maintenant →
            </p>
          </div>
          <button
            type='button'
            onClick={() => onSelectCategory(categories[0]?.id)}
            className='shrink-0 px-5 py-3 rounded-md text-[13px] font-bold text-white cursor-pointer'
            style={{ background: "#1A6BFF" }}
          >
            👑 Voter
          </button>
        </div>
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════
// STEP 2 — NOMINEES VIEW
// ══════════════════════════════════════════════════════════════
function NomineesView({
  event,
  category,
  daysRemaining,
  onBack,
}: {
  event: PublicEvent;
  category: Category;
  daysRemaining: number;
  onBack: () => void;
}) {
  const [selectedNominee, setSelectedNominee] = React.useState<Nominee | null>(
    null,
  );
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [selectedPack, setSelectedPack] = React.useState<number>(10);
  const [customPackInput, setCustomPackInput] = React.useState<string>("");
  const [paymentMethod, setPaymentMethod] = React.useState<"mtn" | "moov">(
    "mtn",
  );

  // Voting flow state
  const [voterEmail, setVoterEmail] = React.useState("");
  const [voteStep, setVoteStep] = React.useState<"pack" | "email" | "success">(
    "pack",
  );
  const [voteError, setVoteError] = React.useState<string | null>(null);

  const queryClient = useQueryClient();
  const castVote = useMutation({
    mutationFn: () =>
      castFreeVote({
        data: {
          nomineeId: selectedNominee!.id,
          categoryId: category.id,
          eventId: event.id,
          voterEmail,
        },
      }),
    onSuccess: () => {
      setVoteStep("success");
      setVoteError(null);
      queryClient.invalidateQueries({
        queryKey: queryKeys.public.eventBySlug(event.slug),
      });
    },
    onError: (err: Error) => {
      if (err.message.includes("ALREADY_VOTED")) {
        setVoteError(
          "Vous avez déjà voté dans cette catégorie avec cet email.",
        );
      } else if (err.message.includes("EVENT_NOT_ACTIVE")) {
        setVoteError("Les votes ne sont plus ouverts pour cet événement.");
      } else {
        setVoteError("Une erreur est survenue. Veuillez réessayer.");
      }
    },
  });

  const handleOpenVoteSheet = () => {
    setVoteStep(isPaid ? "pack" : "email");
    setVoteError(null);
    setVoterEmail("");
    setSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setSheetOpen(false);
    if (voteStep === "success") {
      setVoteStep(isPaid ? "pack" : "email");
      setSelectedNominee(null);
    }
  };

  const activePack =
    customPackInput !== "" ? Number(customPackInput) || 0 : selectedPack;

  const handlePresetClick = (votes: number) => {
    setSelectedPack(votes);
    setCustomPackInput("");
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    setCustomPackInput(val);
  };

  // Sort nominees by vote count descending
  const sorted = [...category.nominees].sort(
    (a, b) => b.voteCount - a.voteCount,
  );
  const catTotalVotes = sorted.reduce((s, n) => s + n.voteCount, 0);
  const maxVotes = sorted[0]?.voteCount ?? 1;
  const isPaid = category.voteType === "paid";
  const price = category.pricePerVote ?? 100;

  return (
    <>
      {/* ── Back nav (mobile) ── */}
      <div
        className='flex items-center gap-2.5 px-4 py-3 md:hidden'
        style={{
          background: "#fff",
          borderBottom: "1px solid rgba(0,0,0,.07)",
        }}
      >
        <button
          type='button'
          onClick={onBack}
          className='w-8 h-8 rounded-lg flex items-center justify-center'
          style={{ background: "#F7F7F5", border: "1px solid rgba(0,0,0,.07)" }}
        >
          <ArrowLeft className='w-4 h-4 text-[#555]' />
        </button>
        <span className='flex-1 text-[13px] font-bold text-[#0A0A0A]'>
          {category.name}
        </span>
        <span className='text-[11px]' style={{ color: "#999" }}>
          {category.nominees.length} nominé
          {category.nominees.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* ── Category hero (mobile) ── */}
      <div
        className='px-4 py-5 md:hidden'
        style={{
          background: "#fff",
          borderBottom: "1px solid rgba(0,0,0,.07)",
        }}
      >
        <div
          className='inline-flex items-center gap-1.5 text-[9px] font-bold tracking-[2px] uppercase mb-2'
          style={{ color: "#1A6BFF" }}
        >
          {category.emoji && <span>{category.emoji}</span>}
          Catégorie
        </div>
        <h2
          className='text-[26px] font-semibold leading-tight mb-1.5'
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            letterSpacing: "-0.5px",
            color: "#0A0A0A",
          }}
        >
          {category.name}
        </h2>
        <p className='text-[12px] mb-3' style={{ color: "#999" }}>
          {event.name}
        </p>
        <div className='flex gap-4'>
          <div>
            <div className='text-[16px] font-extrabold text-[#1A6BFF] leading-none'>
              {catTotalVotes.toLocaleString("fr-FR")}
            </div>
            <div className='text-[9px] font-semibold uppercase tracking-[1px] text-[#999]'>
              Votes
            </div>
          </div>
          <div
            style={{
              borderLeft: "1px solid rgba(0,0,0,.07)",
              paddingLeft: 12,
              marginLeft: 4,
            }}
          >
            <div className='text-[16px] font-extrabold text-[#0A0A0A] leading-none'>
              {category.nominees.length}
            </div>
            <div className='text-[9px] font-semibold uppercase tracking-[1px] text-[#999]'>
              Nominés
            </div>
          </div>
          <div
            style={{
              borderLeft: "1px solid rgba(0,0,0,.07)",
              paddingLeft: 12,
              marginLeft: 4,
            }}
          >
            <div
              className='text-[16px] font-extrabold leading-none'
              style={{ color: "#F59E0B" }}
            >
              {daysRemaining}j
            </div>
            <div className='text-[9px] font-semibold uppercase tracking-[1px] text-[#999]'>
              Restants
            </div>
          </div>
        </div>
      </div>

      {/* ── Desktop: category hero + layout ── */}
      <div className='hidden md:block'>
        {/* Desktop category hero */}
        <div
          className='flex items-start justify-between gap-6 px-10 py-7'
          style={{
            background: "#fff",
            borderBottom: "1px solid rgba(0,0,0,.07)",
          }}
        >
          <div>
            <button
              type='button'
              onClick={onBack}
              className='flex items-center gap-2 text-[12px] font-semibold mb-3.5 cursor-pointer'
              style={{ color: "#1A6BFF" }}
            >
              <ArrowLeft className='w-3.5 h-3.5' />
              {event.name}
            </button>
            <div
              className='text-[9px] font-bold tracking-[3px] uppercase mb-2'
              style={{ color: "#1A6BFF" }}
            >
              {category.emoji && `${category.emoji} `}Catégorie
            </div>
            <h2
              className='text-[36px] font-semibold leading-tight mb-1.5'
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                letterSpacing: "-1px",
                color: "#0A0A0A",
              }}
            >
              {category.name}
            </h2>
            <p className='text-[12px] mb-4' style={{ color: "#999" }}>
              {event.name}
              {isPaid ? " · Votes payants" : " · Votes gratuits"}
            </p>
            <div className='flex gap-6'>
              <div>
                <div className='text-[18px] font-extrabold text-[#1A6BFF]'>
                  {catTotalVotes.toLocaleString("fr-FR")}
                </div>
                <div className='text-[9px] font-semibold uppercase tracking-[1px] text-[#999]'>
                  Votes
                </div>
              </div>
              <div>
                <div className='text-[18px] font-extrabold text-[#0A0A0A]'>
                  {category.nominees.length}
                </div>
                <div className='text-[9px] font-semibold uppercase tracking-[1px] text-[#999]'>
                  Nominés
                </div>
              </div>
              <div>
                <div
                  className='text-[18px] font-extrabold'
                  style={{ color: "#F59E0B" }}
                >
                  {daysRemaining}j
                </div>
                <div className='text-[9px] font-semibold uppercase tracking-[1px] text-[#999]'>
                  Restants
                </div>
              </div>
            </div>
          </div>
          {isPaid && (
            <div
              className='inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[.5px] uppercase px-3 py-1.5 rounded-md'
              style={{
                background: "rgba(26,107,255,.08)",
                color: "#1A6BFF",
                border: "1px solid rgba(26,107,255,.20)",
              }}
            >
              💳 {price.toLocaleString("fr-FR")} FCFA / vote
            </div>
          )}
        </div>

        {/* Desktop nominees + vote panel */}
        <div className='grid grid-cols-[1fr_300px]'>
          {/* Nominees grid */}
          <div className='p-8 border-r border-black/7'>
            <p
              className='text-[10px] font-semibold tracking-[3px] uppercase mb-4'
              style={{ color: "#999" }}
            >
              Choisissez votre nominé{isPaid ? "e" : ""}
            </p>
            <div className='grid grid-cols-3 gap-3.5'>
              {sorted.map((nominee, i) => (
                <NomineeCard
                  key={nominee.id}
                  nominee={nominee}
                  rank={i + 1}
                  isSelected={selectedNominee?.id === nominee.id}
                  catTotalVotes={catTotalVotes}
                  maxVotes={maxVotes}
                  showVotes={event.allowPublicResults}
                  onClick={() =>
                    setSelectedNominee(
                      selectedNominee?.id === nominee.id ? null : nominee,
                    )
                  }
                />
              ))}
            </div>
          </div>

          {/* Vote panel */}
          <div className='p-6 bg-white'>
            <p
              className='text-[11px] font-bold tracking-[2px] uppercase mb-4'
              style={{ color: "#999" }}
            >
              Votre vote
            </p>

            {selectedNominee ? (
              <>
                <div
                  className='flex items-center gap-2.5 p-3 rounded-xl mb-4'
                  style={{
                    background: "rgba(26,107,255,.08)",
                    border: "1px solid rgba(26,107,255,.20)",
                  }}
                >
                  <span className='text-2xl'>{category.emoji ?? "🏆"}</span>
                  <div className='flex-1'>
                    <div
                      className='text-[9px] font-bold uppercase tracking-[1px]'
                      style={{ color: "#1A6BFF" }}
                    >
                      Sélectionné
                    </div>
                    <div className='text-[14px] font-bold text-[#0A0A0A]'>
                      {selectedNominee.name}
                    </div>
                  </div>
                  {event.allowPublicResults && (
                    <div className='text-[15px] font-extrabold text-[#1A6BFF]'>
                      {selectedNominee.voteCount.toLocaleString()}
                    </div>
                  )}
                </div>

                {isPaid ? (
                  <>
                    <p
                      className='text-[11px] font-semibold mb-2'
                      style={{ color: "#999" }}
                    >
                      Choisissez un pack
                    </p>
                    <div className='grid grid-cols-2 gap-1.5 mb-2'>
                      {VOTE_PACKS.map((votes) => {
                        const isActive =
                          customPackInput === "" && selectedPack === votes;
                        return (
                          <button
                            key={votes}
                            type='button'
                            onClick={() => handlePresetClick(votes)}
                            className='relative py-2.5 px-2 rounded-lg text-center cursor-pointer transition-all'
                            style={{
                              border: isActive
                                ? "1px solid #1A6BFF"
                                : "1px solid rgba(0,0,0,.07)",
                              background: isActive
                                ? "rgba(26,107,255,.08)"
                                : "#F7F7F5",
                            }}
                          >
                            {votes === 10 && (
                              <span
                                className='absolute -top-2 left-1/2 -translate-x-1/2 text-[8px] font-bold px-2 py-0.5 rounded-full text-white whitespace-nowrap'
                                style={{ background: "#1A6BFF" }}
                              >
                                Populaire
                              </span>
                            )}
                            <div
                              className='text-[9px] font-semibold mb-0.5'
                              style={{ color: "#999" }}
                            >
                              Pack
                            </div>
                            <div
                              className='text-[16px] font-extrabold leading-none'
                              style={{
                                color: isActive ? "#1A6BFF" : "#0A0A0A",
                              }}
                            >
                              {votes}
                            </div>
                            <div
                              className='text-[11px] font-bold mt-1'
                              style={{ color: isActive ? "#1A6BFF" : "#555" }}
                            >
                              {(votes * price).toLocaleString("fr-FR")} FCFA
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom quantity input */}
                    <div
                      className='flex items-center gap-2 px-3 py-2 rounded-lg mb-3'
                      style={{
                        border:
                          customPackInput !== ""
                            ? "1px solid #1A6BFF"
                            : "1px solid rgba(0,0,0,.07)",
                        background:
                          customPackInput !== ""
                            ? "rgba(26,107,255,.05)"
                            : "#F7F7F5",
                      }}
                    >
                      <span
                        className='text-[11px] font-semibold shrink-0'
                        style={{ color: "#999" }}
                      >
                        Quantité sur mesure
                      </span>
                      <input
                        type='text'
                        inputMode='numeric'
                        placeholder='Ex: 35'
                        value={customPackInput}
                        onChange={handleCustomChange}
                        className='flex-1 min-w-0 bg-transparent text-right text-[14px] font-bold outline-none placeholder:font-normal'
                        style={{
                          color: customPackInput !== "" ? "#1A6BFF" : "#999",
                        }}
                      />
                      <span
                        className='text-[11px] font-semibold shrink-0'
                        style={{
                          color: customPackInput !== "" ? "#1A6BFF" : "#999",
                        }}
                      >
                        votes
                      </span>
                    </div>

                    <div
                      className='flex justify-between items-center px-3 py-2.5 rounded-lg mb-3 text-[12px]'
                      style={{ background: "#F7F7F5" }}
                    >
                      <span style={{ color: "#999" }}>Total à payer</span>
                      <span className='text-[16px] font-extrabold text-[#1A6BFF]'>
                        {activePack > 0
                          ? (activePack * price).toLocaleString("fr-FR")
                          : "—"}{" "}
                        FCFA
                      </span>
                    </div>

                    <p
                      className='text-[11px] font-semibold mb-2'
                      style={{ color: "#999" }}
                    >
                      Mode de paiement
                    </p>
                    {(
                      [
                        { id: "mtn", icon: "📱", label: "MTN Mobile Money" },
                        { id: "moov", icon: "💳", label: "Moov Money" },
                      ] as { id: "mtn" | "moov"; icon: string; label: string }[]
                    ).map(({ id, icon, label }) => (
                      <button
                        key={id}
                        type='button'
                        onClick={() => setPaymentMethod(id)}
                        className='flex items-center gap-2.5 px-3 py-2.5 rounded-lg mb-2 cursor-pointer w-full transition-all'
                        style={{
                          border:
                            paymentMethod === id
                              ? "1px solid #1A6BFF"
                              : "1px solid rgba(0,0,0,.07)",
                          background:
                            paymentMethod === id
                              ? "rgba(26,107,255,.08)"
                              : "#F7F7F5",
                        }}
                      >
                        <div
                          className='w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0'
                          style={{
                            borderColor:
                              paymentMethod === id
                                ? "#1A6BFF"
                                : "rgba(0,0,0,.15)",
                            background:
                              paymentMethod === id ? "#1A6BFF" : "transparent",
                          }}
                        >
                          {paymentMethod === id && (
                            <div className='w-1.5 h-1.5 rounded-full bg-white' />
                          )}
                        </div>
                        <span className='text-sm'>{icon}</span>
                        <span className='text-[12px] font-semibold text-[#0A0A0A]'>
                          {label}
                        </span>
                      </button>
                    ))}
                  </>
                ) : null}

                <button
                  type='button'
                  disabled={isPaid && activePack <= 0}
                  className='w-full py-3.5 rounded-lg text-[14px] font-bold text-white mt-3 cursor-pointer flex items-center justify-center gap-2 transition-colors hover:opacity-90 disabled:opacity-40'
                  style={{ background: "#1A6BFF" }}
                >
                  👑{" "}
                  {isPaid
                    ? activePack > 0
                      ? `Payer ${(activePack * price).toLocaleString("fr-FR")} FCFA`
                      : "Entrez une quantité"
                    : `Voter pour ${selectedNominee.name}`}
                </button>
              </>
            ) : (
              <p
                className='text-[13px] text-center py-8'
                style={{ color: "#999" }}
              >
                Sélectionnez un nominé pour voter
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Nominees grid (mobile) ── */}
      <div className='grid grid-cols-2 gap-2.5 p-4 pb-36 md:hidden'>
        {sorted.map((nominee, i) => (
          <NomineeCard
            key={nominee.id}
            nominee={nominee}
            rank={i + 1}
            isSelected={selectedNominee?.id === nominee.id}
            catTotalVotes={catTotalVotes}
            maxVotes={maxVotes}
            showVotes={event.allowPublicResults}
            onClick={() =>
              setSelectedNominee(
                selectedNominee?.id === nominee.id ? null : nominee,
              )
            }
          />
        ))}
      </div>

      {/* ── Mobile sticky vote bar ── */}
      <div
        className='md:hidden fixed bottom-0 inset-x-0 z-40 px-4 py-3'
        style={{
          background: "rgba(255,255,255,.96)",
          backdropFilter: "blur(12px)",
          borderTop: "1px solid rgba(0,0,0,.07)",
        }}
      >
        {selectedNominee && (
          <div
            className='flex items-center gap-2.5 p-2.5 rounded-lg mb-2.5'
            style={{
              background: "rgba(26,107,255,.08)",
              border: "1px solid rgba(26,107,255,.20)",
            }}
          >
            <span className='text-[18px]'>{category.emoji ?? "🎤"}</span>
            <div className='flex-1'>
              <div
                className='text-[9px] font-bold uppercase tracking-[1px]'
                style={{ color: "#1A6BFF" }}
              >
                Sélectionné
              </div>
              <div className='text-[13px] font-bold text-[#0A0A0A]'>
                {selectedNominee.name}
              </div>
            </div>
            {event.allowPublicResults && (
              <div className='text-[14px] font-extrabold text-[#1A6BFF]'>
                {selectedNominee.voteCount.toLocaleString("fr-FR")}
              </div>
            )}
          </div>
        )}
        <button
          type='button'
          disabled={!selectedNominee}
          onClick={selectedNominee ? handleOpenVoteSheet : undefined}
          className='w-full py-3.5 rounded-lg text-[14px] font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-40'
          style={{ background: "#1A6BFF" }}
        >
          {castVote.isPending ? (
            <Loader2 className='w-4 h-4 animate-spin' />
          ) : (
            <>
              👑{" "}
              {selectedNominee
                ? `Voter pour ${selectedNominee.name} →`
                : "Choisissez un nominé"}
            </>
          )}
        </button>
      </div>

      {/* ── Mobile bottom sheet ── */}
      {sheetOpen && selectedNominee && (
        <>
          {/* Backdrop */}
          <div
            className='md:hidden fixed inset-0 z-50 bg-black/40'
            style={{ backdropFilter: "blur(2px)" }}
            onClick={() => setSheetOpen(false)}
          />
          {/* Sheet */}
          <div
            className='md:hidden fixed bottom-0 inset-x-0 z-50 rounded-t-2xl overflow-y-auto'
            style={{
              background: "#fff",
              maxHeight: "85dvh",
              boxShadow: "0 -8px 40px rgba(0,0,0,.14)",
            }}
          >
            {/* Handle */}
            <div className='flex justify-center pt-3 pb-1'>
              <div className='w-10 h-1 rounded-full bg-gray-200' />
            </div>

            <div className='px-5 pb-8 pt-2'>
              {/* Nominee recap */}
              <div
                className='flex items-center gap-3 p-3 rounded-xl mb-5'
                style={{
                  background: "rgba(26,107,255,.08)",
                  border: "1px solid rgba(26,107,255,.20)",
                }}
              >
                <span className='text-2xl'>{category.emoji ?? "🏆"}</span>
                <div className='flex-1'>
                  <div
                    className='text-[9px] font-bold uppercase tracking-[1px]'
                    style={{ color: "#1A6BFF" }}
                  >
                    Sélectionné
                  </div>
                  <div className='text-[15px] font-bold text-[#0A0A0A]'>
                    {selectedNominee.name}
                  </div>
                </div>
                {event.allowPublicResults && (
                  <div className='text-[15px] font-extrabold text-[#1A6BFF]'>
                    {selectedNominee.voteCount.toLocaleString("fr-FR")}
                  </div>
                )}
              </div>

              {isPaid && (
                <>
                  {/* Pack presets */}
                  <p
                    className='text-[11px] font-semibold mb-2'
                    style={{ color: "#999" }}
                  >
                    Choisissez un pack
                  </p>
                  <div className='grid grid-cols-4 gap-2 mb-2'>
                    {VOTE_PACKS.map((votes) => {
                      const isActivePreset =
                        customPackInput === "" && selectedPack === votes;
                      return (
                        <button
                          key={votes}
                          type='button'
                          onClick={() => handlePresetClick(votes)}
                          className='relative py-3 rounded-xl text-center cursor-pointer transition-all'
                          style={{
                            border: isActivePreset
                              ? "1.5px solid #1A6BFF"
                              : "1px solid rgba(0,0,0,.07)",
                            background: isActivePreset
                              ? "rgba(26,107,255,.08)"
                              : "#F7F7F5",
                          }}
                        >
                          {votes === 10 && (
                            <span
                              className='absolute -top-2 left-1/2 -translate-x-1/2 text-[7px] font-bold px-1.5 py-0.5 rounded-full text-white whitespace-nowrap'
                              style={{ background: "#1A6BFF" }}
                            >
                              Pop.
                            </span>
                          )}
                          <div
                            className='text-[9px] font-semibold'
                            style={{ color: "#999" }}
                          >
                            Pack
                          </div>
                          <div
                            className='text-[18px] font-extrabold leading-tight'
                            style={{
                              color: isActivePreset ? "#1A6BFF" : "#0A0A0A",
                            }}
                          >
                            {votes}
                          </div>
                          <div
                            className='text-[9px] font-bold'
                            style={{
                              color: isActivePreset ? "#1A6BFF" : "#555",
                            }}
                          >
                            {(votes * price).toLocaleString("fr-FR")}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom quantity */}
                  <div
                    className='flex items-center gap-2 px-3 py-2.5 rounded-xl mb-4'
                    style={{
                      border:
                        customPackInput !== ""
                          ? "1.5px solid #1A6BFF"
                          : "1px solid rgba(0,0,0,.07)",
                      background:
                        customPackInput !== ""
                          ? "rgba(26,107,255,.05)"
                          : "#F7F7F5",
                    }}
                  >
                    <span
                      className='text-[11px] font-semibold'
                      style={{ color: "#999" }}
                    >
                      Quantité sur mesure
                    </span>
                    <input
                      type='text'
                      inputMode='numeric'
                      placeholder='Ex: 35'
                      value={customPackInput}
                      onChange={handleCustomChange}
                      className='flex-1 min-w-0 bg-transparent text-right text-[15px] font-bold outline-none placeholder:font-normal'
                      style={{
                        color: customPackInput !== "" ? "#1A6BFF" : "#999",
                      }}
                    />
                    <span
                      className='text-[11px] font-semibold'
                      style={{
                        color: customPackInput !== "" ? "#1A6BFF" : "#999",
                      }}
                    >
                      votes
                    </span>
                  </div>

                  {/* Total */}
                  <div
                    className='flex justify-between items-center px-3 py-3 rounded-xl mb-4'
                    style={{ background: "#F7F7F5" }}
                  >
                    <span className='text-[12px]' style={{ color: "#999" }}>
                      Total à payer
                    </span>
                    <span className='text-[18px] font-extrabold text-[#1A6BFF]'>
                      {activePack > 0
                        ? (activePack * price).toLocaleString("fr-FR")
                        : "—"}{" "}
                      FCFA
                    </span>
                  </div>
                </>
              )}

              {voteStep === "success" ? (
                /* ── Success state ── */
                <div className='flex flex-col items-center py-6 text-center'>
                  <div
                    className='w-16 h-16 rounded-full flex items-center justify-center mb-4'
                    style={{
                      background: "rgba(34,197,94,.12)",
                      border: "1px solid rgba(34,197,94,.25)",
                    }}
                  >
                    <CheckCircle2
                      className='w-8 h-8'
                      style={{ color: "#22C55E" }}
                    />
                  </div>
                  <p
                    className='text-[22px] font-semibold mb-1.5'
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      color: "#0A0A0A",
                    }}
                  >
                    Vote enregistré !
                  </p>
                  <p className='text-[13px] mb-1' style={{ color: "#555" }}>
                    Votre vote pour{" "}
                    <span className='font-bold text-[#0A0A0A]'>
                      {selectedNominee.name}
                    </span>{" "}
                    a bien été pris en compte.
                  </p>
                  <p className='text-[11px] mb-6' style={{ color: "#999" }}>
                    1 vote gratuit par catégorie et par email.
                  </p>
                  <button
                    type='button'
                    onClick={handleCloseSheet}
                    className='w-full py-3.5 rounded-xl text-[14px] font-bold text-white'
                    style={{ background: "#1A6BFF" }}
                  >
                    Continuer →
                  </button>
                </div>
              ) : voteStep === "email" ? (
                /* ── Email collection (free vote) ── */
                <>
                  <p
                    className='text-[11px] font-semibold mb-2'
                    style={{ color: "#999" }}
                  >
                    Votre adresse email
                  </p>
                  <input
                    type='email'
                    inputMode='email'
                    placeholder='votre@email.com'
                    value={voterEmail}
                    onChange={(e) => {
                      setVoterEmail(e.target.value);
                      setVoteError(null);
                    }}
                    className='w-full px-4 py-3 rounded-xl text-[14px] outline-none mb-3'
                    style={{
                      border: voteError
                        ? "1.5px solid #EF4444"
                        : "1.5px solid rgba(26,107,255,.35)",
                      background: "#F7F7F5",
                      color: "#0A0A0A",
                    }}
                  />
                  {voteError && (
                    <p
                      className='text-[12px] mb-3'
                      style={{ color: "#EF4444" }}
                    >
                      {voteError}
                    </p>
                  )}
                  <p className='text-[10px] mb-5' style={{ color: "#999" }}>
                    1 vote gratuit par catégorie. Votre email ne sera jamais
                    partagé.
                  </p>
                  <button
                    type='button'
                    disabled={!voterEmail.includes("@") || castVote.isPending}
                    onClick={() => castVote.mutate()}
                    className='w-full py-4 rounded-xl text-[15px] font-bold text-white flex items-center justify-center gap-2 disabled:opacity-40 transition-opacity'
                    style={{ background: "#1A6BFF" }}
                  >
                    {castVote.isPending ? (
                      <Loader2 className='w-5 h-5 animate-spin' />
                    ) : (
                      <>👑 Confirmer mon vote</>
                    )}
                  </button>
                </>
              ) : (
                /* ── Paid: payment method + pay ── */
                <>
                  <p
                    className='text-[11px] font-semibold mb-2'
                    style={{ color: "#999" }}
                  >
                    Mode de paiement
                  </p>
                  <div className='flex flex-col gap-2 mb-5'>
                    {(
                      [
                        { id: "mtn", icon: "📱", label: "MTN Mobile Money" },
                        { id: "moov", icon: "💳", label: "Moov Money" },
                      ] as { id: "mtn" | "moov"; icon: string; label: string }[]
                    ).map(({ id, icon, label }) => (
                      <button
                        key={id}
                        type='button'
                        onClick={() => setPaymentMethod(id)}
                        className='flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all'
                        style={{
                          border:
                            paymentMethod === id
                              ? "1.5px solid #1A6BFF"
                              : "1px solid rgba(0,0,0,.07)",
                          background:
                            paymentMethod === id
                              ? "rgba(26,107,255,.08)"
                              : "#F7F7F5",
                        }}
                      >
                        <div
                          className='w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0'
                          style={{
                            borderColor:
                              paymentMethod === id
                                ? "#1A6BFF"
                                : "rgba(0,0,0,.15)",
                            background:
                              paymentMethod === id ? "#1A6BFF" : "transparent",
                          }}
                        >
                          {paymentMethod === id && (
                            <div className='w-1.5 h-1.5 rounded-full bg-white' />
                          )}
                        </div>
                        <span className='text-lg'>{icon}</span>
                        <span className='text-[13px] font-semibold text-[#0A0A0A]'>
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type='button'
                    disabled={activePack <= 0}
                    className='w-full py-4 rounded-xl text-[15px] font-bold text-white flex items-center justify-center gap-2 disabled:opacity-40'
                    style={{ background: "#1A6BFF" }}
                  >
                    👑{" "}
                    {activePack > 0
                      ? `Payer ${(activePack * price).toLocaleString("fr-FR")} FCFA`
                      : "Entrez une quantité"}
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════

function PulseDot() {
  return (
    <span className='w-[5px] h-[5px] rounded-full bg-[#22C55E] animate-pulse inline-block' />
  );
}

function StatCell({
  value,
  label,
  color,
  divider,
}: {
  value: string;
  label: string;
  color: string;
  divider?: boolean;
}) {
  return (
    <div
      className='py-3.5 px-2 text-center'
      style={{ borderRight: divider ? "1px solid rgba(0,0,0,.07)" : undefined }}
    >
      <span
        className='block text-[18px] font-extrabold leading-none mb-0.5'
        style={{ color }}
      >
        {value}
      </span>
      <span
        className='text-[9px] font-semibold uppercase tracking-[1px]'
        style={{ color: "#999" }}
      >
        {label}
      </span>
    </div>
  );
}

function DeskStat({
  emoji,
  value,
  label,
  color,
}: {
  emoji: string;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <div
      className='flex items-center gap-3 py-4 mr-7'
      style={{ borderRight: "1px solid rgba(0,0,0,.07)", paddingRight: 28 }}
    >
      <div
        className='w-9 h-9 rounded-lg flex items-center justify-center text-base'
        style={{
          background:
            color === "#1A6BFF"
              ? "rgba(26,107,255,.08)"
              : color === "#F59E0B"
                ? "rgba(245,158,11,.08)"
                : "#F7F7F5",
        }}
      >
        {emoji}
      </div>
      <div>
        <div
          className='text-[22px] font-extrabold leading-none'
          style={{ color }}
        >
          {value}
        </div>
        <div
          className='text-[10px] font-medium mt-0.5'
          style={{ color: "#999" }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}

function MobileCategoryCard({
  cat,
  totalEventVotes,
  onClick,
}: {
  cat: Category;
  totalEventVotes: number;
  onClick: () => void;
}) {
  const catVotes = cat.nominees.reduce((s, n) => s + n.voteCount, 0);
  const progress = totalEventVotes > 0 ? (catVotes / totalEventVotes) * 100 : 0;
  const isPaid = cat.voteType === "paid";

  return (
    <button
      type='button'
      onClick={onClick}
      className='w-full text-left rounded-xl overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5'
      style={{
        background: "#fff",
        border: "1px solid rgba(0,0,0,.07)",
        boxShadow: "0 1px 3px rgba(0,0,0,.04)",
      }}
    >
      <div className='flex items-center gap-3.5 p-3.5'>
        <div
          className='w-11 h-11 rounded-[10px] flex items-center justify-center text-[20px] shrink-0'
          style={{ background: "#F7F7F5", border: "1px solid rgba(0,0,0,.07)" }}
        >
          {cat.emoji ?? "🏆"}
        </div>
        <div className='flex-1 min-w-0'>
          <p className='text-[14px] font-bold text-[#0A0A0A] mb-0.5'>
            {cat.name}
          </p>
          <p className='text-[11px]' style={{ color: "#999" }}>
            {cat.nominees.length} nominé{cat.nominees.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className='text-right shrink-0'>
          <div className='text-[16px] font-extrabold text-[#1A6BFF] leading-none'>
            {catVotes.toLocaleString("fr-FR")}
          </div>
          <div
            className='text-[9px] font-semibold uppercase tracking-[.5px]'
            style={{ color: "#999" }}
          >
            votes
          </div>
        </div>
      </div>
      {/* progress bar */}
      <div
        className='mx-3.5 mb-3.5 h-[3px] rounded-full overflow-hidden'
        style={{ background: "#EEEEEC" }}
      >
        <div
          className='h-full rounded-full transition-all'
          style={{
            width: `${progress}%`,
            background: isPaid ? "#1A6BFF" : "#22C55E",
          }}
        />
      </div>
    </button>
  );
}

function DesktopCategoryCard({
  cat,
  totalEventVotes,
  onClick,
}: {
  cat: Category;
  totalEventVotes: number;
  onClick: () => void;
}) {
  const catVotes = cat.nominees.reduce((s, n) => s + n.voteCount, 0);
  const progress = totalEventVotes > 0 ? (catVotes / totalEventVotes) * 100 : 0;
  const isPaid = cat.voteType === "paid";

  return (
    <button
      type='button'
      onClick={onClick}
      className='text-left rounded-[10px] p-4 cursor-pointer transition-all hover:-translate-y-0.5'
      style={{
        background: "#fff",
        border: "1px solid rgba(0,0,0,.07)",
        boxShadow: "0 1px 3px rgba(0,0,0,.04)",
      }}
    >
      <div className='flex items-start justify-between mb-3'>
        <div
          className='w-10 h-10 rounded-[9px] flex items-center justify-center text-[18px]'
          style={{ background: "#F7F7F5", border: "1px solid rgba(0,0,0,.07)" }}
        >
          {cat.emoji ?? "🏆"}
        </div>
        <span
          className='text-[9px] font-bold tracking-[.5px] uppercase px-1.5 py-0.5 rounded'
          style={
            isPaid
              ? {
                  background: "rgba(26,107,255,.08)",
                  color: "#1A6BFF",
                  border: "1px solid rgba(26,107,255,.20)",
                }
              : { background: "#EEEEEC", color: "#999" }
          }
        >
          {isPaid ? "Payant" : "Gratuit"}
        </span>
      </div>
      <p className='text-[15px] font-bold text-[#0A0A0A] mb-0.5'>{cat.name}</p>
      <p className='text-[11px] mb-3' style={{ color: "#999" }}>
        {cat.nominees.length} nominé{cat.nominees.length !== 1 ? "s" : ""}
      </p>
      <div className='flex items-center justify-between'>
        <div>
          <div className='text-[18px] font-extrabold text-[#1A6BFF] leading-none'>
            {catVotes.toLocaleString("fr-FR")}
          </div>
          <div
            className='text-[9px] font-semibold uppercase tracking-[.5px] mt-0.5'
            style={{ color: "#999" }}
          >
            votes
          </div>
        </div>
        <span className='text-[14px] text-[#1A6BFF] opacity-50'>→</span>
      </div>
      <div
        className='mt-2.5 h-[3px] rounded-full overflow-hidden'
        style={{ background: "#EEEEEC" }}
      >
        <div
          className='h-full rounded-full'
          style={{ width: `${progress}%`, background: "#1A6BFF" }}
        />
      </div>
    </button>
  );
}

function NomineeCard({
  nominee,
  rank,
  isSelected,
  catTotalVotes,
  maxVotes,
  showVotes,
  onClick,
}: {
  nominee: Nominee;
  rank: number;
  isSelected: boolean;
  catTotalVotes: number;
  maxVotes: number;
  showVotes: boolean;
  onClick: () => void;
}) {
  const pct =
    maxVotes > 0 ? Math.round((nominee.voteCount / maxVotes) * 100) : 0;
  const sharePct =
    catTotalVotes > 0
      ? ((nominee.voteCount / catTotalVotes) * 100).toFixed(1)
      : "0";

  return (
    <button
      type='button'
      onClick={onClick}
      className='text-left rounded-xl overflow-hidden cursor-pointer transition-all relative'
      style={{
        background: "#fff",
        border: isSelected ? "2px solid #1A6BFF" : "2px solid rgba(0,0,0,.07)",
        boxShadow: isSelected
          ? "0 0 0 3px rgba(26,107,255,.10), 0 4px 14px rgba(0,0,0,.1)"
          : "0 1px 3px rgba(0,0,0,.04)",
      }}
    >
      {/* Rank badge */}
      <div
        className='absolute top-2 left-2 z-10 w-5 h-5 md:w-6 md:h-6 rounded-md flex items-center justify-center text-[10px] md:text-[11px] font-extrabold'
        style={
          rank === 1
            ? { background: "#1A6BFF", color: "#fff" }
            : { background: "rgba(0,0,0,.45)", color: "rgba(255,255,255,.8)" }
        }
      >
        #{rank}
      </div>

      {/* Check badge (selected) */}
      {isSelected && (
        <div
          className='absolute top-2 right-2 z-10 w-5 h-5 md:w-6 md:h-6 rounded-md flex items-center justify-center'
          style={{ background: "#1A6BFF" }}
        >
          <Check className='w-3 h-3 text-white' strokeWidth={3} />
        </div>
      )}

      {/* Photo */}
      <div
        className='h-[100px] md:h-[120px] overflow-hidden relative flex items-center justify-center text-[44px] md:text-[52px]'
        style={{
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        }}
      >
        {nominee.photoUrl ? (
          <img
            src={nominee.photoUrl}
            alt={nominee.name}
            className='w-full h-full object-cover'
          />
        ) : (
          <span>🎤</span>
        )}
        <div
          className='absolute inset-0'
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,.5) 0%, transparent 50%)",
          }}
        />
      </div>

      {/* Body */}
      <div className='p-2.5 md:p-3'>
        <p className='text-[13px] md:text-[14px] font-bold text-[#0A0A0A] mb-1.5 truncate'>
          {nominee.name}
        </p>
        {showVotes && (
          <>
            <div className='flex items-center gap-1.5 mb-1'>
              <div
                className='flex-1 h-[3px] rounded-full overflow-hidden'
                style={{ background: "#EEEEEC" }}
              >
                <div
                  className='h-full rounded-full'
                  style={{ width: `${pct}%`, background: "#1A6BFF" }}
                />
              </div>
              <span className='text-[12px] font-extrabold text-[#1A6BFF]'>
                {nominee.voteCount.toLocaleString("fr-FR")}
              </span>
            </div>
            <p className='text-[10px]' style={{ color: "#999" }}>
              {sharePct}%
            </p>
          </>
        )}
      </div>
    </button>
  );
}
