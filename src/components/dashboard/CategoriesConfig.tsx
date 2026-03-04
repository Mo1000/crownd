interface CategoryConfigItem {
	categoryId: number;
	name: string;
	emoji?: string;
	nomineeCount: number;
	isActive: boolean;
}

interface CategoriesConfigProps {
	categories: CategoryConfigItem[];
	onToggleCategory: (categoryId: number, isActive: boolean) => void;
}

export function CategoriesConfig({
	categories,
	onToggleCategory,
}: CategoriesConfigProps) {
	return (
		<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] overflow-hidden">
			<div className="px-5 py-4 border-b border-gray-200 dark:border-[#1E1E1E]">
				<h3 className="text-sm font-bold text-gray-900 dark:text-[#FAFAFA]">
					Gestion des catégories
				</h3>
			</div>
			<div className="p-5">
				<div className="space-y-2">
					{categories.map((category) => (
						<div
							key={category.categoryId}
							className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-[#0A0A0A] border border-gray-100 dark:border-[#1E1E1E]"
						>
							{/* Category Info */}
							<div className="flex items-center gap-3 flex-1 min-w-0">
								{category.emoji && (
									<span className="text-lg flex-shrink-0">{category.emoji}</span>
								)}
								<div className="flex-1 min-w-0">
									<div className="font-semibold text-sm text-gray-900 dark:text-[#FAFAFA] truncate">
										{category.name}
									</div>
									<div className="text-[10px] text-gray-500 dark:text-[#6B6B6B]">
										{category.nomineeCount} nominé
										{category.nomineeCount > 1 ? "s" : ""}
									</div>
								</div>
							</div>

							{/* Status Badge & Toggle */}
							<div className="flex items-center gap-3 flex-shrink-0">
								<span
									className={`text-[10px] font-medium px-2 py-1 rounded-full ${
										category.isActive
											? "bg-[#22C55E]/10 text-[#22C55E]"
											: "bg-gray-200 dark:bg-[#1E1E1E] text-gray-500 dark:text-[#6B6B6B]"
									}`}
								>
									{category.isActive ? "● Active" : "● Inactive"}
								</span>

								{/* Toggle Switch */}
								<button
									type="button"
									onClick={() =>
										onToggleCategory(category.categoryId, !category.isActive)
									}
									className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#1A6BFF] focus:ring-offset-2 dark:focus:ring-offset-[#141414] ${
										category.isActive
											? "bg-[#1A6BFF]"
											: "bg-gray-300 dark:bg-[#2E2E2E]"
									}`}
									aria-label={`Toggle ${category.name}`}
								>
									<span
										className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
											category.isActive ? "translate-x-5" : "translate-x-0.5"
										}`}
									/>
								</button>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
