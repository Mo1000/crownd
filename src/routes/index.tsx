import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle, Crown, Users, Zap } from "lucide-react";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	return (
		<div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA]">
			{/* Header */}
			<header className="border-b border-[#1E1E1E]">
				<div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<Crown className="w-8 h-8 text-[#1A6BFF]" />
						<h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond']">
							Crow<em className="not-italic font-semibold text-[#1A6BFF]">nd</em>
						</h1>
					</div>
					<nav className="flex items-center gap-4">
						<Link
							to="/auth/login"
							className="px-4 py-2 text-sm text-[#FAFAFA] hover:text-[#1A6BFF] transition-colors"
						>
							Se connecter
						</Link>
						<Link
							to="/auth/register"
							className="px-4 py-2 text-sm bg-[#1A6BFF] text-white rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5"
						>
							Commencer
						</Link>
					</nav>
				</div>
			</header>

			{/* Hero Section */}
			<section className="max-w-7xl mx-auto px-6 py-24 text-center">
				<div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1A6BFF]/10 border border-[#1A6BFF]/20 rounded-full text-sm text-[#1A6BFF] mb-8">
					<Zap className="w-4 h-4" />
					<span>Plateforme de vote pour l'Afrique de l'Ouest</span>
				</div>

				<h2 className="text-5xl md:text-6xl font-light tracking-tight font-['Cormorant_Garamond'] mb-6">
					Couronnez vos{" "}
					<em className="not-italic font-semibold text-[#1A6BFF]">champions</em>
				</h2>

				<p className="text-xl text-[#A8A8A8] max-w-2xl mx-auto mb-12">
					Organisez des votes en ligne pour vos événements (awards, concours,
					élections) avec paiement Mobile Money et résultats en temps réel.
				</p>

				<div className="flex items-center justify-center gap-4">
					<Link
						to="/auth/register"
						className="px-8 py-3 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5 inline-flex items-center gap-2"
					>
						Créer un événement
						<ArrowRight className="w-4 h-4" />
					</Link>
					<a
						href="#features"
						className="px-8 py-3 border border-[#2E2E2E] text-[#FAFAFA] rounded-sm hover:bg-[#1E1E1E] transition-colors"
					>
						En savoir plus
					</a>
				</div>

				{/* Stats */}
				<div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-16 pt-16 border-t border-[#1E1E1E]">
					<div>
						<div className="text-3xl font-semibold text-[#1A6BFF] mb-1">0</div>
						<div className="text-sm text-[#6B6B6B]">Événements créés</div>
					</div>
					<div>
						<div className="text-3xl font-semibold text-[#1A6BFF] mb-1">0</div>
						<div className="text-sm text-[#6B6B6B]">Votes collectés</div>
					</div>
					<div>
						<div className="text-3xl font-semibold text-[#1A6BFF] mb-1">4</div>
						<div className="text-sm text-[#6B6B6B]">Pays couverts</div>
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section id="features" className="max-w-7xl mx-auto px-6 py-24">
				<div className="text-center mb-16">
					<h3 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] mb-4">
						Tout ce dont vous avez besoin
					</h3>
					<p className="text-[#A8A8A8]">
						Une plateforme complète pour vos événements de vote
					</p>
				</div>

				<div className="grid md:grid-cols-3 gap-8">
					<div className="p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg">
						<div className="w-12 h-12 bg-[#1A6BFF]/10 rounded-lg flex items-center justify-center mb-4">
							<Crown className="w-6 h-6 text-[#1A6BFF]" />
						</div>
						<h4 className="text-xl font-semibold mb-2">
							Configuration facile
						</h4>
						<p className="text-[#A8A8A8]">
							Créez votre événement en 5 minutes. Ajoutez catégories et nominés,
							configurez les votes et lancez.
						</p>
					</div>

					<div className="p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg">
						<div className="w-12 h-12 bg-[#22C55E]/10 rounded-lg flex items-center justify-center mb-4">
							<CheckCircle className="w-6 h-6 text-[#22C55E]" />
						</div>
						<h4 className="text-xl font-semibold mb-2">Mobile Money</h4>
						<p className="text-[#A8A8A8]">
							Acceptez les paiements MTN et Moov Money. Vos votants paient
							facilement avec leur téléphone.
						</p>
					</div>

					<div className="p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg">
						<div className="w-12 h-12 bg-[#A855F7]/10 rounded-lg flex items-center justify-center mb-4">
							<Users className="w-6 h-6 text-[#A855F7]" />
						</div>
						<h4 className="text-xl font-semibold mb-2">Résultats en direct</h4>
						<p className="text-[#A8A8A8]">
							Suivez les votes en temps réel. Classement live, statistiques et
							graphiques pour votre événement.
						</p>
					</div>
				</div>
			</section>

			{/* CTA Section */}
			<section className="max-w-7xl mx-auto px-6 py-24">
				<div className="bg-linear-to-r from-[#1A6BFF]/10 to-[#A855F7]/10 border border-[#1A6BFF]/20 rounded-2xl p-12 text-center">
					<h3 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] mb-4">
						Prêt à lancer votre événement ?
					</h3>
					<p className="text-[#A8A8A8] mb-8 max-w-xl mx-auto">
						Rejoignez les organisateurs qui font confiance à Crownd pour leurs
						awards et concours en Afrique de l'Ouest.
					</p>
					<Link
						to="/auth/register"
						className="inline-flex items-center gap-2 px-8 py-3 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5"
					>
						Créer mon compte gratuit
						<ArrowRight className="w-4 h-4" />
					</Link>
				</div>
			</section>

			{/* Footer */}
			<footer className="border-t border-[#1E1E1E] mt-24">
				<div className="max-w-7xl mx-auto px-6 py-12">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Crown className="w-6 h-6 text-[#1A6BFF]" />
							<span className="text-sm text-[#6B6B6B]">
								© 2026 Crownd by Smarttco
							</span>
						</div>
						<div className="flex items-center gap-6 text-sm text-[#6B6B6B]">
							<a href="#" className="hover:text-[#1A6BFF] transition-colors">
								Contact
							</a>
							<a href="#" className="hover:text-[#1A6BFF] transition-colors">
								Documentation
							</a>
							<a href="#" className="hover:text-[#1A6BFF] transition-colors">
								Conditions
							</a>
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
}
