import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import { getPublicEventBySlug } from "#/services/public/event.public.api";
import { ErrorState, LoadingState } from "#/components/states";
import ThemeToggle from "#/components/ThemeToggle";
import {
	ArrowLeft,
	Calendar,
	Crown,
	MapPin,
	Trophy,
	Users,
} from "lucide-react";
import moment from "moment";

export const Route = createFileRoute("/$eventSlug")({
	component: EventDetailPage,
	errorComponent: ErrorState,
	pendingComponent: LoadingState,
	notFoundComponent() {
		return (
			<div className="min-h-screen bg-app flex flex-col items-center justify-center gap-4 text-content">
				<Crown className="w-16 h-16 text-divider" />
				<p className="text-xl font-semibold">Événement introuvable</p>
				<Link to="/" className="text-sm text-crownd-blue hover:underline">
					← Retour aux événements
				</Link>
			</div>
		);
	},
});

function EventDetailPage() {
	const { eventSlug } = Route.useParams();

	const { data, isLoading, error } = useQuery({
		queryKey: queryKeys.public.eventBySlug(eventSlug),
		queryFn: () => getPublicEventBySlug({ data: { slug: eventSlug } }),
		retry: false,
	});

	if (isLoading) return <LoadingState />;

	if (error || !data) {
		throw notFound();
	}

	const { event, categories } = data;
	const isActive = event.status === "active";
	const totalVotes = categories
		.flatMap((c) => c.nominees)
		.reduce((sum, n) => sum + n.voteCount, 0);

	return (
		<div className="min-h-screen bg-app text-content">
			{/* Minimal header */}
			<header className="sticky top-0 z-50 border-b border-divider bg-app/95 backdrop-blur-sm">
				<div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
					<Link
						to="/"
						className="flex items-center gap-2 text-sm text-content-secondary hover:text-content transition-colors"
					>
						<ArrowLeft className="w-4 h-4" />
						<span className="hidden sm:inline">Retour</span>
					</Link>

					<div className="flex items-center gap-2">
						<Crown className="w-5 h-5 text-crownd-blue" />
						<span className="text-lg font-light tracking-tight font-['Cormorant_Garamond'] text-content">
							Crow
							<em className="not-italic font-semibold text-crownd-blue">nd</em>
						</span>
					</div>

					<ThemeToggle variant="circle-blur" start="top-right" />
				</div>
			</header>

			{/* Banner */}
			<div className="relative aspect-[3/1] min-h-[200px] bg-linear-to-br from-crownd-blue/20 to-crownd-purple/10 overflow-hidden">
				{event.bannerUrl ? (
					<img
						src={event.bannerUrl}
						alt={event.name}
						className="w-full h-full object-cover"
					/>
				) : (
					<div className="w-full h-full flex items-center justify-center text-8xl opacity-20 select-none">
						{event.emoji}
					</div>
				)}
				<div className="absolute inset-0 bg-linear-to-t from-app/80 to-transparent" />
			</div>

			{/* Event info card */}
			<div className="max-w-5xl mx-auto px-4 sm:px-6">
				<div className="relative -mt-16 mb-8 bg-surface border border-divider rounded-xl p-6 shadow-sm">
					<div className="flex items-start gap-4">
						{/* Logo or emoji */}
						<div className="shrink-0 w-16 h-16 rounded-xl border border-divider bg-surface-alt flex items-center justify-center overflow-hidden text-3xl">
							{event.logoUrl ? (
								<img src={event.logoUrl} alt="" className="w-full h-full object-cover" />
							) : (
								event.emoji
							)}
						</div>

						<div className="flex-1 min-w-0">
							<div className="flex flex-wrap items-center gap-2 mb-1">
								<h1 className="text-2xl md:text-3xl font-light tracking-tight font-['Cormorant_Garamond'] text-content">
									{event.name}
								</h1>
								<span
									className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
										isActive
											? "bg-crownd-green/10 text-crownd-green border border-crownd-green/20"
											: "bg-surface-alt text-content-subtle border border-divider"
									}`}
								>
									<span className="w-1.5 h-1.5 rounded-full bg-current" />
									{isActive ? "En cours" : "Terminé"}
								</span>
							</div>

							{event.description && (
								<p className="text-sm text-content-secondary mb-3">{event.description}</p>
							)}

							<div className="flex flex-wrap items-center gap-4 text-xs text-content-subtle">
								{event.location && (
									<span className="flex items-center gap-1.5">
										<MapPin className="w-3.5 h-3.5" />
										{event.location}
									</span>
								)}
								<span className="flex items-center gap-1.5">
									<Calendar className="w-3.5 h-3.5" />
									{moment(event.votingOpenAt).format("D MMM")} →{" "}
									{moment(event.votingCloseAt).format("D MMM YYYY")}
								</span>
								{event.ceremonyAt && (
									<span className="flex items-center gap-1.5">
										<Trophy className="w-3.5 h-3.5" />
										Cérémonie : {moment(event.ceremonyAt).format("D MMM YYYY")}
									</span>
								)}
								<span className="flex items-center gap-1.5">
									<Users className="w-3.5 h-3.5" />
									{totalVotes.toLocaleString("fr-FR")} vote{totalVotes !== 1 ? "s" : ""}
								</span>
							</div>
						</div>
					</div>
				</div>

				{/* Categories + nominees */}
				{categories.length === 0 ? (
					<div className="text-center py-20 text-content-subtle">
						<Crown className="w-12 h-12 mx-auto mb-3 text-divider" />
						<p>Aucune catégorie disponible pour le moment.</p>
					</div>
				) : (
					<div className="space-y-10 pb-16">
						{categories.map((cat) => (
							<section key={cat.id}>
								{/* Category header */}
								<div className="flex items-center gap-3 mb-5">
									{cat.emoji && (
										<span className="text-2xl">{cat.emoji}</span>
									)}
									<div>
										<h2 className="text-xl font-semibold text-content">{cat.name}</h2>
										{cat.description && (
											<p className="text-sm text-content-secondary">{cat.description}</p>
										)}
									</div>
									<div className="ml-auto text-xs text-content-subtle">
										{cat.nominees.length} nominé{cat.nominees.length !== 1 ? "s" : ""}
									</div>
								</div>

								{/* Nominees grid */}
								{cat.nominees.length === 0 ? (
									<p className="text-sm text-content-subtle py-4">
										Aucun nominé dans cette catégorie.
									</p>
								) : (
									<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
										{cat.nominees.map((nominee) => (
											<NomineeCard
												key={nominee.id}
												nominee={nominee}
												isActive={isActive}
												voteType={cat.voteType}
												pricePerVote={cat.pricePerVote}
												allowPublicResults={event.allowPublicResults}
											/>
										))}
									</div>
								)}
							</section>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

type NomineeCardProps = {
	nominee: {
		id: string;
		name: string;
		bio?: string | null;
		photoUrl?: string | null;
		voteCount: number;
	};
	isActive: boolean;
	voteType: "free" | "paid";
	pricePerVote?: number | null;
	allowPublicResults: boolean;
};

function NomineeCard({
	nominee,
	isActive,
	voteType,
	pricePerVote,
	allowPublicResults,
}: NomineeCardProps) {
	return (
		<div className="group bg-surface border border-divider rounded-xl overflow-hidden hover:border-crownd-blue/30 transition-all duration-150 hover:-translate-y-0.5">
			{/* Photo */}
			<div className="aspect-square bg-linear-to-br from-crownd-blue/10 to-crownd-purple/10 relative overflow-hidden">
				{nominee.photoUrl ? (
					<img
						src={nominee.photoUrl}
						alt={nominee.name}
						className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
					/>
				) : (
					<div className="w-full h-full flex items-center justify-center">
						<Crown className="w-8 h-8 text-crownd-blue/30" />
					</div>
				)}
			</div>

			<div className="p-3">
				<p className="font-semibold text-sm text-content line-clamp-1 mb-1">{nominee.name}</p>
				{nominee.bio && (
					<p className="text-xs text-content-subtle line-clamp-2 mb-2">{nominee.bio}</p>
				)}

				{/* Vote count if results are public */}
				{allowPublicResults && (
					<p className="text-xs text-content-subtle mb-2">
						{nominee.voteCount.toLocaleString("fr-FR")} vote
						{nominee.voteCount !== 1 ? "s" : ""}
					</p>
				)}

				{/* Vote button */}
				{isActive && (
					<button
						type="button"
						className="w-full py-1.5 px-3 text-xs font-medium rounded-lg bg-crownd-blue text-white hover:bg-crownd-blue-light transition-colors disabled:opacity-50"
					>
						{voteType === "paid" && pricePerVote
							? `Voter · ${pricePerVote} FCFA`
							: "Voter gratuitement"}
					</button>
				)}
			</div>
		</div>
	);
}
