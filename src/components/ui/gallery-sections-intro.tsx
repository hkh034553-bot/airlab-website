'use client';

import { useRef, useMemo } from 'react';
import {
	motion,
	useScroll,
	useTransform,
	useSpring,
	type MotionValue,
} from 'framer-motion';
import { ArrowRight, ChevronDown, Images, Layers } from 'lucide-react';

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

interface StagePhotoSlot {
	boxClass: string;
	xRange: [string, string];
	yRange: [string, string];
	rotateRange: [number, number];
	scaleRange: [number, number];
	opacityOutput: [number, number, number];
	zIndex: number;
}

const STAGE_SLOTS: StagePhotoSlot[] = [
	// 0: Center hero photo — zooms smoothly toward viewer
	{
		boxClass: 'w-[74vw] sm:w-[46vw] max-w-[580px] aspect-[16/10]',
		xRange: ['0%', '0%'],
		yRange: ['0%', '-6%'],
		rotateRange: [0, 0],
		scaleRange: [0.96, 1.48],
		opacityOutput: [0.92, 1, 0.18],
		zIndex: 30,
	},
	// 1: Left-inner card — parts smoothly left
	{
		boxClass: 'w-[46vw] sm:w-[30vw] max-w-[380px] aspect-[16/10]',
		xRange: ['-44%', '-108%'],
		yRange: ['10%', '-12%'],
		rotateRange: [-6, -15],
		scaleRange: [0.86, 1.12],
		opacityOutput: [0.78, 0.72, 0],
		zIndex: 20,
	},
	// 2: Right-inner card — parts smoothly right
	{
		boxClass: 'w-[46vw] sm:w-[30vw] max-w-[380px] aspect-[16/10]',
		xRange: ['44%', '108%'],
		yRange: ['-10%', '12%'],
		rotateRange: [6, 15],
		scaleRange: [0.86, 1.12],
		opacityOutput: [0.78, 0.72, 0],
		zIndex: 20,
	},
	// 3: Upper-left outer card — sweeps outward top-left
	{
		boxClass: 'hidden sm:block sm:w-[24vw] max-w-[300px] aspect-[16/10]',
		xRange: ['-78%', '-145%'],
		yRange: ['-48%', '-85%'],
		rotateRange: [-11, -22],
		scaleRange: [0.74, 0.96],
		opacityOutput: [0.48, 0.38, 0],
		zIndex: 10,
	},
	// 4: Lower-right outer card — sweeps outward bottom-right
	{
		boxClass: 'hidden sm:block sm:w-[24vw] max-w-[300px] aspect-[16/10]',
		xRange: ['78%', '145%'],
		yRange: ['48%', '85%'],
		rotateRange: [11, 22],
		scaleRange: [0.74, 0.96],
		opacityOutput: [0.48, 0.38, 0],
		zIndex: 10,
	},
];

function OpeningStagePhoto({
	src,
	alt,
	slot,
	progress,
	idx,
}: {
	src: string;
	alt: string;
	slot: StagePhotoSlot;
	progress: MotionValue<number>;
	idx: number;
}) {
	const x = useTransform(progress, [0, 1], slot.xRange);
	const y = useTransform(progress, [0, 1], slot.yRange);
	const rotate = useTransform(progress, [0, 1], slot.rotateRange);
	const scale = useTransform(progress, [0, 1], slot.scaleRange);
	const opacity = useTransform(progress, [0, 0.68, 1], slot.opacityOutput);

	return (
		<motion.div
			style={{ x, y, rotate, scale, opacity, zIndex: slot.zIndex }}
			className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform"
		>
			<div
				className={`relative overflow-hidden border ${
					idx === 0
						? 'border-[#C77DFF]/60 shadow-[0_30px_80px_-14px_rgba(0,0,0,0.8),0_0_45px_-10px_rgba(157,78,221,0.45)]'
						: 'border-white/20 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.65)]'
				} bg-[#10002B] ${slot.boxClass}`}
			>
				<img
					src={src}
					alt={alt}
					loading={idx < 3 ? 'eager' : 'lazy'}
					decoding="async"
					className={`h-full w-full object-cover ${idx === 0 ? 'brightness-90' : 'brightness-75'}`}
				/>
				<div className="absolute inset-0 bg-gradient-to-t from-[#10002B]/70 via-transparent to-[#10002B]/25" />
			</div>
		</motion.div>
	);
}

function ScrollRevealSectionCard({
	section,
	idx,
	onSelect,
}: {
	section: GallerySectionPreview;
	idx: number;
	onSelect: () => void;
}) {
	const cardRef = useRef<HTMLButtonElement | null>(null);
	const { scrollYProgress } = useScroll({
		target: cardRef,
		offset: ['start end', 'center center'],
	});
	const smooth = useSpring(scrollYProgress, {
		stiffness: 150,
		damping: 26,
		mass: 0.25,
	});

	// Scroll-driven card reveal + cover depth + fanned mini photo deck spread
	const cardY = useTransform(smooth, [0, 1], [54, 0]);
	const cardScale = useTransform(smooth, [0, 1], [0.92, 1]);
	const cardOpacity = useTransform(smooth, [0, 0.75, 1], [0.25, 0.95, 1]);

	const bgY = useTransform(smooth, [0, 1], [-20, 12]);
	const leftCardX = useTransform(smooth, [0.1, 1], [0, -50]);
	const leftCardRotate = useTransform(smooth, [0.1, 1], [0, -9]);
	const rightCardX = useTransform(smooth, [0.1, 1], [0, 50]);
	const rightCardRotate = useTransform(smooth, [0.1, 1], [0, 8]);
	const fanOpacity = useTransform(smooth, [0.05, 0.8], [0.2, 0.9]);

	const cover = section.previewImages[0];
	const secondary = section.previewImages.slice(1, 3);
	const indexLabel = String(idx + 1).padStart(2, '0');

	return (
		<motion.button
			ref={cardRef}
			type="button"
			onClick={onSelect}
			style={{ y: cardY, scale: cardScale, opacity: cardOpacity }}
			whileHover={{ y: -6 }}
			whileTap={{ scale: 0.985 }}
			className="group relative w-full text-left overflow-hidden bg-[var(--ink-dark)] text-white border border-[var(--border-hairline)] hover:border-[#C77DFF]/75 shadow-[0_18px_45px_-16px_rgba(16,0,43,0.35)] hover:shadow-[0_28px_65px_-14px_rgba(123,44,191,0.45)] transition-[border-color,box-shadow] duration-300 cursor-pointer will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-orange)]"
		>
			<div className="relative h-[330px] sm:h-[370px] w-full overflow-hidden">
				{/* Parallax Ambient Cover */}
				{cover && (
					<motion.img
						style={{ y: bgY }}
						src={cover.src}
						alt={cover.alt}
						loading={idx < 3 ? 'eager' : 'lazy'}
						decoding="async"
						className="absolute inset-0 h-full w-full object-cover opacity-55 scale-112 group-hover:scale-118 group-hover:opacity-70 transition-[opacity,transform] duration-700 ease-out"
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

				{/* Scroll-Driven Fanned Preview Photo Stack */}
				<div className="relative z-10 flex items-center justify-center h-[140px] sm:h-[160px] px-6">
					{secondary[1] && (
						<motion.div
							style={{ x: leftCardX, rotate: leftCardRotate, opacity: fanOpacity }}
							className="absolute w-[150px] sm:w-[175px] aspect-[16/10] overflow-hidden border border-white/25 bg-[#10002B] shadow-xl scale-88 transition-transform duration-500 ease-out group-hover:-translate-x-4 group-hover:-rotate-5"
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
							style={{ x: rightCardX, rotate: rightCardRotate, opacity: fanOpacity }}
							className="absolute w-[150px] sm:w-[175px] aspect-[16/10] overflow-hidden border border-white/25 bg-[#10002B] shadow-xl scale-88 transition-transform duration-500 ease-out group-hover:translate-x-4 group-hover:rotate-5"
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
						<div className="relative z-10 w-[185px] sm:w-[220px] aspect-[16/10] overflow-hidden border border-[#C77DFF]/65 bg-[#10002B] shadow-[0_18px_40px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1">
							<img
								src={cover.src}
								alt={cover.alt}
								className="h-full w-full object-cover"
								loading={idx < 3 ? 'eager' : 'lazy'}
								decoding="async"
							/>
						</div>
					)}
				</div>

				{/* Bottom Info & Explore Arrow */}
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
}

export function GallerySectionsIntro({
	sections,
	totalPhotos,
	onSelectSection,
	onViewAll,
}: GallerySectionsIntroProps) {
	const stageContainerRef = useRef<HTMLDivElement | null>(null);
	const sectionsGridRef = useRef<HTMLDivElement | null>(null);

	const { scrollYProgress } = useScroll({
		target: stageContainerRef,
		offset: ['start start', 'end end'],
	});
	const smoothProgress = useSpring(scrollYProgress, {
		stiffness: 135,
		damping: 26,
		mass: 0.22,
	});

	const overlayOpacity = useTransform(smoothProgress, [0, 0.35], [1, 0]);
	const overlayY = useTransform(smoothProgress, [0, 0.35], [0, -32]);
	const revealHintOpacity = useTransform(smoothProgress, [0.55, 0.9], [0, 1]);
	const revealHintY = useTransform(smoothProgress, [0.55, 0.9], [20, 0]);
	const progressBarScaleX = useTransform(smoothProgress, [0, 1], [0, 1]);

	// Curate up to 5 distinct photos round-robin across populated sections for the opening zoom-parting stage
	const stagePhotos = useMemo(() => {
		const picked: { src: string; alt: string }[] = [];
		const seen = new Set<string>();
		let depth = 0;
		while (picked.length < 5 && depth < 4) {
			let addedThisRound = false;
			for (const sec of sections) {
				const img = sec.previewImages[depth];
				if (img && !seen.has(img.src)) {
					seen.add(img.src);
					picked.push(img);
					addedThisRound = true;
					if (picked.length >= 5) break;
				}
			}
			if (!addedThisRound) break;
			depth += 1;
		}
		return picked;
	}, [sections]);

	if (sections.length === 0) return null;

	const gridColsClass =
		sections.length === 1
			? 'grid-cols-1 max-w-3xl mx-auto'
			: sections.length === 2
				? 'grid-cols-1 md:grid-cols-2'
				: sections.length === 3
					? 'grid-cols-1 md:grid-cols-3'
					: 'grid-cols-1 md:grid-cols-2';

	const scrollToSections = () => {
		sectionsGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0, y: -16 }}
			transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
			className="relative w-full"
		>
			{/* ── SCROLL-ZOOM PARTING OPENING STAGE ── */}
			<div ref={stageContainerRef} className="relative w-full h-[155vh] bg-[var(--ink-dark)]">
				<div className="sticky top-[72px] h-[calc(100vh-72px)] w-full overflow-hidden flex items-center justify-center">
					{/* Ambient Violet Spotlight */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 bg-radial from-[#7B2CBF]/28 via-[#10002B]/70 to-[#10002B]"
					/>

					{/* Symmetrical Zoom-and-Parting Photo Deck */}
					{stagePhotos.map((photo, idx) => (
						<OpeningStagePhoto
							key={`${photo.src}-${idx}`}
							src={photo.src}
							alt={photo.alt}
							slot={STAGE_SLOTS[idx]}
							progress={smoothProgress}
							idx={idx}
						/>
					))}

					{/* Opening Title Overlay (fades smoothly out as you scroll) */}
					<motion.div
						style={{ opacity: overlayOpacity, y: overlayY }}
						className="relative z-40 px-6 text-center max-w-2xl"
					>
						<div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/45 border border-white/20 backdrop-blur-md text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0AAFF] mb-4">
							<Layers className="w-3.5 h-3.5" />
							<span>
								{sections.length} {sections.length === 1 ? 'Collection' : 'Collections'} · {totalPhotos}{' '}
								{totalPhotos === 1 ? 'Photo' : 'Photos'}
							</span>
						</div>

						<h2 className="font-head text-3xl sm:text-5xl font-extrabold text-white tracking-tight drop-shadow-[0_6px_28px_rgba(0,0,0,0.8)]">
							Scroll to Uncover the Lab
						</h2>

						<div className="mt-6 flex flex-col items-center gap-3">
							<button
								type="button"
								onClick={scrollToSections}
								className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#7B2CBF] hover:bg-[#9D4EDD] text-white text-xs sm:text-sm font-semibold border border-white/20 shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer"
							>
								<span>Jump to Sections</span>
								<ChevronDown className="w-4 h-4 animate-bounce" />
							</button>
						</div>
					</motion.div>

					{/* End-of-Scroll Reveal Prompt (appears as photos part open) */}
					<motion.div
						style={{ opacity: revealHintOpacity, y: revealHintY }}
						className="pointer-events-none absolute bottom-10 inset-x-0 z-40 flex flex-col items-center gap-1.5"
					>
						<span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E0AAFF]">
							Choose a Collection Below
						</span>
						<ChevronDown className="w-4 h-4 text-[#C77DFF] animate-bounce" />
					</motion.div>

					{/* Bottom Scroll Progress Hairline */}
					<div className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] bg-white/10 z-40">
						<motion.div
							style={{ scaleX: progressBarScaleX, transformOrigin: 'left' }}
							className="h-full w-full bg-gradient-to-r from-[#7B2CBF] via-[#C77DFF] to-[#E0AAFF]"
						/>
					</div>
				</div>
			</div>

			{/* ── SCROLL-REVEALED GALLERY SECTIONS GRID ── */}
			<div
				ref={sectionsGridRef}
				className="scroll-mt-[88px] pt-14 sm:pt-20 pb-20 px-4 sm:px-8 max-w-[1240px] mx-auto"
			>
				<div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5 text-left">
					<div>
						<span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-orange)] mb-1.5">
							<Layers className="w-3.5 h-3.5" />
							<span>Gallery Sections</span>
						</span>
						<h2 className="font-head text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
							Select a Section to Explore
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
				</div>

				<div className={`grid ${gridColsClass} gap-6 sm:gap-8`}>
					{sections.map((section, idx) => (
						<ScrollRevealSectionCard
							key={section.id}
							section={section}
							idx={idx}
							onSelect={() => onSelectSection(section.id)}
						/>
					))}
				</div>
			</div>
		</motion.div>
	);
}

export default GallerySectionsIntro;
