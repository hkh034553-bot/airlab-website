'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Images, Layers } from 'lucide-react';

export interface GallerySectionPreview {
	id: string;
	label: string;
	description: string;
	count: number;
	previewImages: {
		src: string;
		alt: string;
	}[];
}

interface GallerySectionsIntroProps {
	sections: GallerySectionPreview[];
	totalPhotos: number;
	onSelectSection: (sectionId: string) => void;
	onViewAll: () => void;
}

export function GallerySectionsIntro({
	sections,
	totalPhotos,
	onSelectSection,
	onViewAll,
}: GallerySectionsIntroProps) {
	if (sections.length === 0) return null;

	const gridColsClass =
		sections.length === 1
			? 'grid-cols-1 max-w-3xl mx-auto'
			: sections.length === 2
				? 'grid-cols-1 md:grid-cols-2'
				: sections.length === 3
					? 'grid-cols-1 md:grid-cols-3'
					: 'grid-cols-1 md:grid-cols-2';

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0, y: -16, scale: 0.98 }}
			transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
			className="pt-10 sm:pt-14 pb-20 px-4 sm:px-8 max-w-[1240px] mx-auto"
		>
			{/* Intro Header Bar */}
			<motion.div
				initial={{ opacity: 0, y: 18 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
				className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5 text-left"
			>
				<div>
					<span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-orange)] mb-1.5">
						<Layers className="w-3.5 h-3.5" />
						<span>Choose a Collection</span>
					</span>
					<h2 className="font-head text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
						Explore Gallery Sections
					</h2>
				</div>

				{sections.length > 1 && (
					<button
						type="button"
						onClick={onViewAll}
						className="group inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--ink-dark)] text-[var(--text-primary)] hover:text-white border border-[var(--border-hairline)] hover:border-[var(--ink-dark)] text-xs sm:text-sm font-semibold transition-all duration-250 cursor-pointer shadow-2xs"
					>
						<Images className="w-4 h-4 text-[var(--accent-orange)] group-hover:text-[#C77DFF] transition-colors" />
						<span>View All Photos</span>
						<span className="px-2 py-0.5 rounded-full bg-[var(--border-hairline)]/60 group-hover:bg-white/15 text-[11px] font-bold">
							{totalPhotos}
						</span>
					</button>
				)}
			</motion.div>

			{/* Animated Gallery Section Portal Cards */}
			<div className={`grid ${gridColsClass} gap-6 sm:gap-8`}>
				{sections.map((section, idx) => {
					const cover = section.previewImages[0];
					const secondary = section.previewImages.slice(1, 3);
					const indexLabel = String(idx + 1).padStart(2, '0');

					return (
						<motion.button
							key={section.id}
							type="button"
							onClick={() => onSelectSection(section.id)}
							initial={{ opacity: 0, y: 42, scale: 0.94, filter: 'blur(8px)' }}
							animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
							transition={{
								type: 'spring',
								stiffness: 185,
								damping: 24,
								mass: 0.9,
								delay: 0.08 + idx * 0.11,
							}}
							whileHover={{ y: -6 }}
							whileTap={{ scale: 0.985 }}
							className="group relative w-full text-left overflow-hidden bg-[var(--ink-dark)] text-white border border-[var(--border-hairline)] hover:border-[#C77DFF]/70 shadow-[0_18px_45px_-16px_rgba(16,0,43,0.35)] hover:shadow-[0_28px_65px_-14px_rgba(123,44,191,0.42)] transition-[border-color,box-shadow] duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-orange)]"
						>
							{/* Ambient Cover Backdrop */}
							<div className="relative h-[320px] sm:h-[360px] w-full overflow-hidden">
								{cover && (
									<img
										src={cover.src}
										alt={cover.alt}
										loading={idx < 3 ? 'eager' : 'lazy'}
										decoding="async"
										className="absolute inset-0 h-full w-full object-cover opacity-55 scale-105 group-hover:scale-112 group-hover:opacity-70 transition-all duration-700 ease-out"
									/>
								)}
								<div className="absolute inset-0 bg-gradient-to-t from-[#10002B] via-[#10002B]/55 to-[#10002B]/25" />
								<div className="absolute inset-0 bg-radial from-[#9D4EDD]/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

								{/* Top Row: Index Number + Photo Count Pill */}
								<div className="relative z-10 flex items-center justify-between p-5 sm:p-6">
									<span className="font-head text-xs font-bold tracking-[0.24em] text-[#E0AAFF]/90 bg-black/35 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
										{indexLabel}
									</span>
									<span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-black/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
										<Images className="w-3.5 h-3.5 text-[#C77DFF]" />
										<span>
											{section.count} {section.count === 1 ? 'Photo' : 'Photos'}
										</span>
									</span>
								</div>

								{/* Center Interactive Fanned Preview Deck (fans out on hover!) */}
								<div className="relative z-10 flex items-center justify-center h-[135px] sm:h-[155px] px-6">
									{secondary[1] && (
										<motion.div
											initial={{ opacity: 0, rotate: 0, x: 0, scale: 0.85 }}
											animate={{ opacity: 0.78, rotate: -9, x: -46, scale: 0.86 }}
											transition={{
												type: 'spring',
												stiffness: 170,
												damping: 22,
												delay: 0.24 + idx * 0.11,
											}}
											className="absolute w-[150px] sm:w-[175px] aspect-[16/10] overflow-hidden border border-white/25 bg-[#10002B] shadow-xl transition-transform duration-500 ease-out group-hover:-translate-x-5 group-hover:-rotate-6"
										>
											<img
												src={secondary[1].src}
												alt={secondary[1].alt}
												className="h-full w-full object-cover brightness-85"
												loading="lazy"
												decoding="async"
											/>
										</motion.div>
									)}

									{secondary[0] && (
										<motion.div
											initial={{ opacity: 0, rotate: 0, x: 0, scale: 0.85 }}
											animate={{ opacity: 0.86, rotate: 8, x: 46, scale: 0.88 }}
											transition={{
												type: 'spring',
												stiffness: 170,
												damping: 22,
												delay: 0.2 + idx * 0.11,
											}}
											className="absolute w-[150px] sm:w-[175px] aspect-[16/10] overflow-hidden border border-white/25 bg-[#10002B] shadow-xl transition-transform duration-500 ease-out group-hover:translate-x-5 group-hover:rotate-6"
										>
											<img
												src={secondary[0].src}
												alt={secondary[0].alt}
												className="h-full w-full object-cover brightness-90"
												loading="lazy"
												decoding="async"
											/>
										</motion.div>
									)}

									{cover && (
										<motion.div
											initial={{ opacity: 0, y: 14, scale: 0.9 }}
											animate={{ opacity: 1, y: 0, scale: 1 }}
											transition={{
												type: 'spring',
												stiffness: 190,
												damping: 22,
												delay: 0.16 + idx * 0.11,
											}}
											className="relative z-10 w-[180px] sm:w-[215px] aspect-[16/10] overflow-hidden border border-[#C77DFF]/60 bg-[#10002B] shadow-[0_18px_40px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1"
										>
											<img
												src={cover.src}
												alt={cover.alt}
												className="h-full w-full object-cover"
												loading={idx < 3 ? 'eager' : 'lazy'}
												decoding="async"
											/>
										</motion.div>
									)}
								</div>

								{/* Bottom Info & Explore CTA */}
								<div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 flex items-end justify-between gap-4">
									<div className="min-w-0">
										<h3 className="font-head text-2xl sm:text-[26px] font-bold text-white tracking-tight leading-tight group-hover:text-[#E0AAFF] transition-colors">
											{section.label}
										</h3>
										<p className="mt-1 text-xs sm:text-sm text-white/75 line-clamp-2 max-w-md">
											{section.description}
										</p>
									</div>

									<span className="shrink-0 w-10 h-10 rounded-full bg-white/12 group-hover:bg-[#7B2CBF] border border-white/20 group-hover:border-[#C77DFF] flex items-center justify-center text-white transition-all duration-300 group-hover:translate-x-0.5 shadow-md">
										<ArrowRight className="w-4 h-4" />
									</span>
								</div>
							</div>
						</motion.button>
					);
				})}
			</div>
		</motion.div>
	);
}

export default GallerySectionsIntro;
