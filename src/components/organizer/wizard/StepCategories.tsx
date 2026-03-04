import { Button } from "#/components/ui/button";
import { Plus, GripVertical, Trash2 } from "lucide-react";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { useState } from "react";

interface Category {
	id: string;
	name: string;
	description: string;
	emoji: string;
	active: boolean;
}

interface StepCategoriesProps {
	data: {
		categories: Category[];
	};
	onUpdate: (data: { categories: Category[] }) => void;
	onNext: () => void;
	onBack: () => void;
	isFirstStep: boolean;
	isLastStep: boolean;
}

const emojiOptions = ["🎤", "🎵", "🎬", "👗", "🎨", "⚽", "🏆", "📚", "🎪", "🎸"];

export function StepCategories({
	data,
	onUpdate,
	onNext,
	onBack,
}: StepCategoriesProps) {
	const [categories, setCategories] = useState<Category[]>(
		data.categories.length > 0
			? data.categories
			: [
					{
						id: crypto.randomUUID(),
						name: "",
						description: "",
						emoji: "🎤",
						active: true,
					},
				],
	);

	const handleAddCategory = () => {
		const newCategory: Category = {
			id: crypto.randomUUID(),
			name: "",
			description: "",
			emoji: emojiOptions[0],
			active: true,
		};
		setCategories([...categories, newCategory]);
	};

	const handleRemoveCategory = (id: string) => {
		setCategories(categories.filter((cat) => cat.id !== id));
	};

	const handleUpdateCategory = (
		id: string,
		field: keyof Category,
		value: string | boolean,
	) => {
		setCategories(
			categories.map((cat) => (cat.id === id ? { ...cat, [field]: value } : cat)),
		);
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onUpdate({ categories });
		onNext();
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			{/* Title */}
			<div>
				<h2 className="text-xl font-bold text-(--text-primary) mb-1">
					Catégories de vote
				</h2>
				<p className="text-sm text-(--text-secondary)">
					Créez les catégories dans lesquelles les nominés concourront
				</p>
			</div>

			{/* Categories list */}
			<div className="space-y-4">
				{categories.map((category, index) => (
					<div
						key={category.id}
						className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-5 shadow-sm"
					>
						<div className="flex items-start gap-4">
							{/* Drag handle */}
							<div className="pt-8 cursor-grab active:cursor-grabbing">
								<GripVertical className="w-5 h-5 text-(--text-tertiary)" />
							</div>

							{/* Content */}
							<div className="flex-1 space-y-4">
								<div className="flex items-center justify-between">
									<span className="text-sm font-bold text-(--text-tertiary)">
										Catégorie {index + 1}
									</span>
									{categories.length > 1 && (
										<button
											type="button"
											onClick={() => handleRemoveCategory(category.id)}
											className="p-1.5 rounded-md hover:bg-(--hover-bg) text-(--text-tertiary) hover:text-crownd-red transition-colors"
										>
											<Trash2 className="w-4 h-4" />
										</button>
									)}
								</div>

								{/* Emoji picker */}
								<div className="space-y-2">
									<Label className="text-xs font-semibold">Icône</Label>
									<div className="flex gap-2">
										{emojiOptions.map((emoji) => (
											<button
												key={emoji}
												type="button"
												onClick={() =>
													handleUpdateCategory(category.id, "emoji", emoji)
												}
												className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${
													category.emoji === emoji
														? "bg-crownd-blue-dim ring-2 ring-crownd-blue"
														: "bg-(--bg-secondary) hover:bg-(--bg-tertiary)"
												}`}
											>
												{emoji}
											</button>
										))}
									</div>
								</div>

								{/* Name */}
								<div className="space-y-2">
									<Label className="text-sm font-semibold">
										Nom de la catégorie *
									</Label>
									<Input
										type="text"
										placeholder="Ex: Artiste Masculin de l'année"
										value={category.name}
										onChange={(e) =>
											handleUpdateCategory(category.id, "name", e.target.value)
										}
										required
									/>
								</div>

								{/* Description */}
								<div className="space-y-2">
									<Label className="text-sm font-semibold">Description</Label>
									<Textarea
										placeholder="Description de la catégorie (optionnel)"
										value={category.description}
										onChange={(e) =>
											handleUpdateCategory(
												category.id,
												"description",
												e.target.value,
											)
										}
										rows={2}
										className="resize-none"
									/>
								</div>
							</div>
						</div>
					</div>
				))}
			</div>

			{/* Add category button */}
			<button
				type="button"
				onClick={handleAddCategory}
				className="w-full rounded-[10px] border-2 border-dashed border-(--border-secondary) bg-transparent p-4 flex items-center justify-center gap-2 text-sm font-semibold text-(--text-tertiary) hover:border-crownd-blue-border hover:bg-crownd-blue-dim hover:text-crownd-blue transition-all"
			>
				<Plus className="w-4 h-4" />
				Ajouter une catégorie
			</button>

			{/* Actions */}
			<div className="flex items-center justify-between pt-4">
				<Button
					type="button"
					onClick={onBack}
					variant="outline"
					className="font-semibold"
				>
					← Retour
				</Button>
				<Button
					type="submit"
					className="bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-6"
				>
					Suivant →
				</Button>
			</div>
		</form>
	);
}
