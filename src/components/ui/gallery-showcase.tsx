'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
	motion,
	AnimatePresence,
	useScroll,
	useTransform,
	useSpring,
	useMotionValue,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play } from 'lucide-react';

export interface GalleryShowcaseItem {
	key: string;
	src: string;
	alt?: string;
	title: string;
	category?: string;
	caption?: string;
	date?: string;
}

interface GalleryShowcaseProps {
	items: GalleryShowcaseItem[];
	/** Called when the user clicks the active/featured photo to open lightbox */
	onOpenLightbox: (index: number) => void;
}

const AUTO_ADVANCE_MS = 4800;

export function GalleryShowcase({ items, onOpenLightbox }: GalleryShowcaseProps) {
	const [activeIndex, setActiveIndex] = useState(0);
	const [isPaused, setIsPaused] = useState(false);
	const [hasEntered, setHasEntered] = useState(false);
	const stageRef = useRef<HTMLDivElement | null>(null);

	const count = items.length;
	const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
	const activeItem = items[safeIndex];

	// Trigger dramatic opening fan-out right after mount
	useEffect(() => {
		const id = window.requestAnimationFrame(() => setHasEntered(true));
		return () => window.cancelAnimationFrame(id);
	}, []);

	// Reset index when category / items change
	useEffect(() => {
		setActiveIndex(0);
	}, [count]);

	// Gentle auto-advance when 2+ items and not hovered/paused
	useEffect(() => {
		if (count <= 1 || isPaused) return;
		const timer = window.setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % count);
		}, AUTO_ADVANCE_MS);
		return () => window.clearInterval(timer);
	}, [count, isPaused]);

	// Scroll-linked subtle depth parallax as user scrolls past the showcase
	const { scrollYProgress } = useScroll({
		target: stageRef,
		offset: ['start end', 'end start'],
	});
	const smoothScroll = useSpring(scrollYProgress, {
		stiffness: 120,
		damping: 24,
		mass: 0.25,
	});
	const scrollYShift = useTransform(smoothScroll, [0, 1], [24, -36]);
	const scrollSpread = useTransform(smoothScroll, [0.45, 1], [1, 1.14]);

	// Interactive 3D pointer tilt on the stage
	const mouseX = useMotionValue(0);
	const mouseY = useMotionValue(0);
	const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
		stiffness: 160,
		damping: 22,
	});
	const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
		stiffness: 160,
		damping: 22,
	});

	const handlePointerMove = useCallback(
		(e: React.PointerEvent<HTMLDivElement>) => {
			const rect = e.currentTarget.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
			mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
		},
		[mouseX, mouseY],
	);

	const handlePointerLeave = useCallback(() => {
		mouseX.set(0);
		mouseY.set(0);
		setIsPaused(false);
	}, [mouseX, mouseY]);

	const goPrev = useCallback(() => {
		if (count <= 1) return;
		setActiveIndex((prev) => (prev - 1 + count) % count);
	}, [count]);

	const goNext = useCallback(() => {
		if (count <= 1) return;
		setActiveIndex((prev) => (prev + 1) % count);
	}, [count]);

	if (count === 0 || !activeItem) {
		return null;
	}

	// Compute shortest circular offset from activeIndex so cards fan symmetrically left & right
	const getCircularOffset = (idx: number) => {
		let diff = idx - safeIndex;
		if (count > 2) {
			if (diff > count / 2) diff -= count;
			if (diff < -count / 2) diff += count;
		} else if (count === 2) {
			// Place the second card neatly to the right when index 0 is active, left when index 1 is active
			diff = idx === safeIndex ? 0 : safeIndex === 0 ? 1 : -1;
		}
		return diff;
	};

	return (
		<section
			ref={stageRef}
			onPointerMove={handlePointerMove}
			onPointerEnter={() => setIsPaused(true)}
			onPointerLeave={handlePointerLeave}
			className="relative w-full overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--ink-dark)] text-white py-10 sm:py-14 select-none"
		>
			{/* Dynamic Ambient Backdrop Crossfading to Active Photo */}
			<div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
				<AnimatePresence mode="sync">
					<motion.img
						key={activeItem.src}
						src={activeItem.src}
						alt=""
						initial={{ opacity: 0, scale: 1.12 }}
						animate={{ opacity: 0.24, scale: 1.06 }}
						exit={{ opacity: 0, scale: 1.14 }}
						transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
						className="absolute inset-0 h-full w-full object-cover blur-3xl saturate-150"
					/>
				</AnimatePresence>
				<div className="absolute inset-0 bg-gradient-to-b from-[#10002B]/85 via-[#10002B]/55 to-[#10002B]/95" />
				<div className="absolute -top-24 left-1/2 -translate-x-1/2 h-[340px] w-[620px] rounded-full bg-[#9D4EDD]/20 blur-3xl" />
			</div>

			<div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-8">
				{/* 3D Interactive Fanned Stage */}
				<motion.div
					style={{
						y: scrollYShift,
						scaleX: scrollSpread,
						perspective: 1400,
					}}
					className="relative h-[340px] sm:h-[430px] md:h-[480px] w-full flex items-center justify-center"
				>
					<motion.div
						style={{
							rotateX: tiltX,
							rotateY: tiltY,
							transformStyle: 'preserve-3d',
						}}
						className="relative h-full w-full flex items-center justify-center"
					>
						{items.map((item, idx) => {
							const offset = getCircularOffset(idx);
							const absOffset = Math.abs(offset);
							const isActive = offset === 0;
							const isVisible = absOffset <= 2;

							if (!isVisible) return null;

							// Fanned deck coordinates
							const xPercent = offset * (absOffset === 1 ? 56 : 94);
							const yPx = absOffset === 0 ? 0 : absOffset === 1 ? 18 : 38;
							const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.8 : 0.64;
							const rotateZ = offset * (absOffset === 1 ? 4.5 : 8);
							const rotateY = offset * -18;
							const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.72 : 0.35;
							const zIndex = 30 - absOffset * 10;

							return (
								<motion.div
									key={item.key}
									initial={{
										opacity: 0,
										scale: 0.72,
										x: 0,
										y: 48,
										rotateZ: 0,
										rotateY: 0,
										filter: 'blur(10px)',
									}}
									animate={
										hasEntered
											? {
													opacity,
													scale,
													x: `${xPercent}%`,
													y: yPx,
													rotateZ,
													rotateY,
													filter: isActive ? 'blur(0px)' : 'blur(0.5px)',
												}
											: undefined
									}
									transition={{
										type: 'spring',
										stiffness: 210,
										damping: 26,
										mass: 0.85,
										delay: hasEntered ? 0 : idx * 0.06,
									}}
									whileHover={
										isActive
											? { scale: 1.025, y: -4 }
											: { scale: scale + 0.04, opacity: Math.min(1, opacity + 0.18) }
									}
									style={{ zIndex }}
									onClick={() => {
										if (isActive) {
											onOpenLightbox(idx);
										} else {
											setActiveIndex(idx);
										}
									}}
									role="button"
									tabIndex={0}
									onKeyDown={(e) => {
										if (e.key === 'Enter' || e.key === ' ') {
											e.preventDefault();
											if (isActive) onOpenLightbox(idx);
											else setActiveIndex(idx);
										}
									}}
									aria-label={isActive ? `Open ${item.title}` : `Focus ${item.title}`}
									className={`group absolute w-[82vw] max-w-[660px] sm:w-[62vw] md:w-[54vw] aspect-[16/10] overflow-hidden cursor-pointer border transition-shadow duration-300 ${
										isActive
											? 'border-[#C77DFF]/65 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.75),0_0_40px_-8px_rgba(157,78,221,0.45)]'
											: 'border-white/15 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.6)]'
									}`}
								>
									<img
										src={item.src}
										alt={item.alt || item.title}
										draggable={false}
										loading={absOffset <= 1 ? 'eager' : 'lazy'}
										decoding="async"
										className={`h-full w-full object-cover transition-transform duration-700 ${
											isActive ? 'group-hover:scale-105' : 'brightness-75 group-hover:brightness-95'
										}`}
									/>

									{/* Subtle dark vignette for text contrast on active card */}
									<div
										className={`absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent transition-opacity duration-300 ${
											isActive ? 'opacity-100' : 'opacity-60'
										}`}
									/>

									{/* Top-left category pill & top-right expand icon on active card */}
									{isActive && (
										<>
											{item.category && (
												<div className="absolute top-4 left-4 pointer-events-none">
													<span className="px-3 py-1 rounded-full bg-[#7B2CBF]/85 text-white text-[11px] font-semibold backdrop-blur-md border border-white/20 shadow-sm">
														{item.category}
													</span>
												</div>
											)}
											<div className="absolute top-4 right-4 pointer-events-none">
												<span className="p-2 rounded-full bg-black/55 text-white backdrop-blur-md border border-white/15 opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all inline-flex items-center">
													<Maximize2 className="w-3.5 h-3.5" />
												</span>
											</div>
										</>
									)}

									{/* Bottom Caption Overlay on Active Card */}
									{isActive && (
										<motion.div
											key={`meta-${item.key}`}
											initial={{ opacity: 0, y: 10 }}
											animate={{ opacity: 1, y: 0 }}
											transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
											className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-left pointer-events-none"
										>
											<h3 className="font-head text-base sm:text-xl font-bold text-white leading-snug">
												{item.title}
											</h3>
											{item.caption && (
												<p className="mt-1 text-xs sm:text-sm text-white/80 line-clamp-1">
													{item.caption}
												</p>
											)}
										</motion.div>
									)}
								</motion.div>
							);
						})}
					</motion.div>

					{/* Left / Right Navigation Arrows */}
					{count > 1 && (
						<>
							<button
								type="button"
								onClick={goPrev}
								aria-label="Previous featured photo"
								className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-[#7B2CBF] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer shadow-lg"
							>
								<ChevronLeft className="w-5 h-5" />
							</button>
							<button
								type="button"
								onClick={goNext}
								aria-label="Next featured photo"
								className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-[#7B2CBF] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer shadow-lg"
							>
								<ChevronRight className="w-5 h-5" />
							</button>
						</>
					)}
				</motion.div>

				{/* Bottom Progress Dots + Counter + Auto-play Toggle */}
				{count > 1 && (
					<div className="mt-5 sm:mt-6 flex items-center justify-center gap-4">
						<span className="text-[11px] font-semibold tracking-[0.18em] text-white/60 tabular-nums">
							{String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
						</span>

						<div className="flex items-center gap-1.5">
							{items.map((item, idx) => {
								const active = idx === safeIndex;
								return (
									<button
										key={item.key}
										type="button"
										onClick={() => setActiveIndex(idx)}
										aria-label={`Show photo ${idx + 1}`}
										className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
											active
												? 'w-7 bg-[#C77DFF]'
												: 'w-1.5 bg-white/30 hover:bg-white/60'
										}`}
									/>
								);
							})}
						</div>

						<button
							type="button"
							onClick={() => setIsPaused((p) => !p)}
							aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
							className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/15 transition-colors cursor-pointer"
						>
							{isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
						</button>
					</div>
				)}
			</div>
		</section>
	);
}

export default GalleryShowcase;
