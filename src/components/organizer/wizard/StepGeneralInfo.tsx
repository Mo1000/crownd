import { Calendar, MapPin, Link as LinkIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";

interface StepGeneralInfoProps {
	data: {
		name: string;
		description: string;
		slug: string;
		emoji: string;
		votingOpenAt: string;
		votingCloseAt: string;
		ceremonyAt: string;
		location: string;
	};
	onUpdate: (data: Partial<StepGeneralInfoProps["data"]>) => void;
	onNext: () => void;
	onBack: () => void;
	isFirstStep: boolean;
	isLastStep: boolean;
}

const emojiOptions = ["🎵", "🎭", "👗", "🎬", "🏆", "⚽", "🎨", "📚", "🎪", "🎸"];

export function StepGeneralInfo({
	data,
	onUpdate,
	onNext,
	isFirstStep,
}: StepGeneralInfoProps) {
	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onNext();
	};

	// Auto-generate slug from name
	const handleNameChange = (name: string) => {
		onUpdate({ name });
		if (!data.slug) {
			const slug = name
				.toLowerCase()
				.normalize("NFD")
				.replace(/[\u0300-\u036f]/g, "")
				.replace(/[^a-z0-9]+/g, "-")
				.replace(/(^-|-$)/g, "");
			onUpdate({ slug });
		}
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			{/* Title */}
			<div>
				<h2 className="text-xl font-bold text-(--text-primary) mb-1">
					Informations générales
				</h2>
				<p className="text-sm text-(--text-secondary)">
					Définissez les détails principaux de votre événement
				</p>
			</div>

			{/* Card */}
			<div className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-6 space-y-5 shadow-sm">
				{/* Emoji picker */}
				<div className="space-y-2">
					<Label htmlFor="emoji" className="text-sm font-semibold">
						Icône de l'événement
					</Label>
					<div className="flex gap-2">
						{emojiOptions.map((emoji) => (
							<button
								key={emoji}
								type="button"
								onClick={() => onUpdate({ emoji })}
								className={`w-12 h-12 rounded-lg text-2xl flex items-center justify-center transition-all ${
									data.emoji === emoji
										? "bg-crownd-blue-dim ring-2 ring-crownd-blue"
										: "bg-(--bg-secondary) hover:bg-(--bg-tertiary)"
								}`}
							>
								{emoji}
							</button>
						))}
					</div>
				</div>

				{/* Event name */}
				<div className="space-y-2">
					<Label htmlFor="name" className="text-sm font-semibold">
						Nom de l'événement *
					</Label>
					<Input
						id="name"
						type="text"
						placeholder="Ex: Bénin Music Awards 2026"
						value={data.name}
						onChange={(e) => handleNameChange(e.target.value)}
						required
						className="font-display text-base"
					/>
				</div>

				{/* Description */}
				<div className="space-y-2">
					<Label htmlFor="description" className="text-sm font-semibold">
						Description
					</Label>
					<Textarea
						id="description"
						placeholder="Décrivez votre événement en quelques lignes..."
						value={data.description}
						onChange={(e) => onUpdate({ description: e.target.value })}
						rows={4}
						className="resize-none"
					/>
					<p className="text-xs text-(--text-tertiary)">
						{data.description.length}/500 caractères
					</p>
				</div>

				{/* Location */}
				<div className="space-y-2">
					<Label htmlFor="location" className="text-sm font-semibold">
						Lieu
					</Label>
					<div className="relative">
						<MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" />
						<Input
							id="location"
							type="text"
							placeholder="Ex: Cotonou, Bénin"
							value={data.location}
							onChange={(e) => onUpdate({ location: e.target.value })}
							className="pl-10"
						/>
					</div>
				</div>

				{/* URL slug */}
				<div className="space-y-2">
					<Label htmlFor="slug" className="text-sm font-semibold">
						URL personnalisée *
					</Label>
					<div className="flex items-center gap-2">
						<div className="flex items-center flex-1 rounded-lg border border-(--border-primary) bg-(--bg-secondary) overflow-hidden">
							<span className="px-3 text-sm text-(--text-tertiary) whitespace-nowrap">
								crownd.io/
							</span>
							<input
								id="slug"
								type="text"
								placeholder="benin-music-awards-2026"
								value={data.slug}
								onChange={(e) =>
									onUpdate({
										slug: e.target.value
											.toLowerCase()
											.replace(/[^a-z0-9-]/g, ""),
									})
								}
								required
								pattern="[a-z0-9-]+"
								className="flex-1 px-3 py-2 bg-transparent border-none outline-none text-sm font-medium text-(--text-primary) placeholder:text-(--text-tertiary)"
							/>
						</div>
						<LinkIcon className="w-4 h-4 text-(--text-tertiary)" />
					</div>
					<p className="text-xs text-(--text-tertiary)">
						Lettres minuscules, chiffres et tirets uniquement
					</p>
				</div>

				{/* Dates */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
					<div className="space-y-2">
						<Label htmlFor="votingOpenAt" className="text-sm font-semibold">
							Ouverture des votes *
						</Label>
						<div className="relative">
							<Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" />
							<Input
								id="votingOpenAt"
								type="date"
								value={data.votingOpenAt}
								onChange={(e) => onUpdate({ votingOpenAt: e.target.value })}
								required
								className="pl-10"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="votingCloseAt" className="text-sm font-semibold">
							Clôture des votes *
						</Label>
						<div className="relative">
							<Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" />
							<Input
								id="votingCloseAt"
								type="date"
								value={data.votingCloseAt}
								onChange={(e) => onUpdate({ votingCloseAt: e.target.value })}
								required
								className="pl-10"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="ceremonyAt" className="text-sm font-semibold">
							Date de cérémonie
						</Label>
						<div className="relative">
							<Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" />
							<Input
								id="ceremonyAt"
								type="date"
								value={data.ceremonyAt}
								onChange={(e) => onUpdate({ ceremonyAt: e.target.value })}
								className="pl-10"
							/>
						</div>
					</div>
				</div>
			</div>

			{/* Actions */}
			<div className="flex items-center justify-between pt-4">
				<div className="text-xs text-(--text-tertiary)">
					* Champs obligatoires
				</div>
				<div className="flex gap-3">
					<Button
						type="submit"
						className="bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-6"
					>
						Suivant →
					</Button>
				</div>
			</div>
		</form>
	);
}
