'use client';

import { useScroll, useTransform, useSpring, motion } from 'framer-motion';
import { useRef } from 'react';

export interface ZoomParallaxImage {
	src: string;
	alt?: string;
	title?: string;
	category?: string;
}

export interface ZoomParallaxProps {
	/** Array of images to be displayed in the parallax effect (2 to 7 images) */
	images: ZoomParallaxImage[];
	/** Optional label shown in the subtle scroll cue */
	sectionLabel?: string;
	/** Optional callback when an image card is clicked */
	onImageClick?: (index: number) => void;
}

interface SlotConfig {
	/** Inline CSS styles for responsive positioning & sizing of the card */
	boxClass: string;
	/** Target scale at end of scroll (starts at 1) */
	maxScale: number;
}

/**
 * Tailored, balanced compositions for 2–7 images so there are never
 * lopsided empty quadrants when a category has fewer than 7 photos.
 */
function getLayoutForCount(count: number): SlotConfig[] {
	switch (count) {
		case 2:
			return [
				{ boxClass: 'h-[36vh] sm:h-[42vh] w-[42vw] sm:w-[34vw] -left-[22vw] sm:-left-[18.5vw]', maxScale: 1.75 },
				{ boxClass: 'h-[36vh] sm:h-[42vh] w-[42vw] sm:w-[34vw] left-[22vw] sm:left-[18.5vw]', maxScale: 2.05 },
			];
		case 3:
			return [
				{ boxClass: 'h-[32vh] sm:h-[38vh] w-[38vw] sm:w-[28vw]', maxScale: 2.4 },
				{ boxClass: 'h-[26vh] sm:h-[34vh] w-[26vw] sm:w-[22vw] -left-[34vw] sm:-left-[27vw] -top-[4vh]', maxScale: 3.1 },
				{ boxClass: 'h-[26vh] sm:h-[34vh] w-[26vw] sm:w-[22vw] left-[34vw] sm:left-[27vw] top-[4vh]', maxScale: 3.1 },
			];
		case 4:
			return [
				{ boxClass: 'h-[26vh] sm:h-[30vh] w-[36vw] sm:w-[28vw]', maxScale: 2.6 },
				{ boxClass: 'h-[19vh] sm:h-[22vh] w-[40vw] sm:w-[30vw] -top-[25vh] sm:-top-[28vh]', maxScale: 3.2 },
				{ boxClass: 'h-[28vh] sm:h-[34vh] w-[26vw] sm:w-[22vw] -left-[33vw] sm:-left-[27vw] top-[2vh]', maxScale: 3.5 },
				{ boxClass: 'h-[28vh] sm:h-[34vh] w-[26vw] sm:w-[22vw] left-[33vw] sm:left-[27vw] top-[2vh]', maxScale: 3.5 },
			];
		case 5:
			return [
				{ boxClass: 'h-[25vh] sm:h-[28vh] w-[34vw] sm:w-[26vw]', maxScale: 2.7 },
				{ boxClass: 'h-[18vh] sm:h-[21vh] w-[38vw] sm:w-[28vw] -top-[24vh] sm:-top-[27vh]', maxScale: 3.3 },
				{ boxClass: 'h-[26vh] sm:h-[32vh] w-[24vw] sm:w-[21vw] -left-[32vw] sm:-left-[26vw]', maxScale: 3.6 },
				{ boxClass: 'h-[26vh] sm:h-[32vh] w-[24vw] sm:w-[21vw] left-[32vw] sm:left-[26vw]', maxScale: 3.6 },
				{ boxClass: 'h-[18vh] sm:h-[20vh] w-[38vw] sm:w-[28vw] top-[24vh] sm:top-[26.5vh]', maxScale: 3.3 },
			];
		case 6:
			return [
				{ boxClass: 'h-[24vh] sm:h-[27vh] w-[32vw] sm:w-[26vw]', maxScale: 2.8 },
				{ boxClass: 'h-[18vh] sm:h-[22vh] w-[34vw] sm:w-[28vw] -top-[24vh] sm:-top-[27vh] left-[2vw]', maxScale: 3.4 },
				{ boxClass: 'h-[30vh] sm:h-[36vh] w-[22vw] sm:w-[20vw] -left-[30vw] sm:-left-[25vw] -top-[4vh]', maxScale: 3.8 },
				{ boxClass: 'h-[22vh] sm:h-[26vh] w-[24vw] sm:w-[22vw] left-[30vw] sm:left-[26vw] -top-[1vh]', maxScale: 3.6 },
				{ boxClass: 'h-[18vh] sm:h-[21vh] w-[28vw] sm:w-[23vw] top-[24vh] sm:top-[26.5vh] -left-[18vw] sm:-left-[15vw]', maxScale: 4.0 },
				{ boxClass: 'h-[18vh] sm:h-[21vh] w-[28vw] sm:w-[23vw] top-[24vh] sm:top-[26.5vh] left-[18vw] sm:left-[15vw]', maxScale: 4.0 },
			];
		default:
			return [
				{ boxClass: 'h-[23vh] sm:h-[25vh] w-[30vw] sm:w-[25vw]', maxScale: 3.0 },
				{ boxClass: 'h-[20vh] sm:h-[24vh] w-[34vw] sm:w-[32vw] -top-[25vh] sm:-top-[27vh] left-[4vw]', maxScale: 3.6 },
				{ boxClass: 'h-[32vh] sm:h-[38vh] w-[21vw] sm:w-[19vw] -left-[28vw] sm:-left-[24vw] -top-[7vh]', maxScale: 4.0 },
				{ boxClass: 'h-[22vh] sm:h-[24vh] w-[24vw] sm:w-[22vw] left-[29vw] sm:left-[25.5vw]', maxScale: 3.6 },
				{ boxClass: 'h-[19vh] sm:h-[21vh] w-[22vw] sm:w-[19vw] top-[24vh] sm:top-[25.5vh] left-[4vw]', maxScale: 4.0 },
				{ boxClass: 'h-[19vh] sm:h-[21vh] w-[26vw] sm:w-[25vw] top-[24vh] sm:top-[25.5vh] -left-[23vw] sm:-left-[20.5vw]', maxScale: 4.4 },
				{ boxClass: 'h-[14vh] sm:h-[15vh] w-[16vw] sm:w-[15vw] top-[21vh] sm:top-[22.5vh] left-[25vw] sm:left-[23vw]', maxScale: 4.6 },
			];
	}
}

interface ParallaxFrameProps {
	image: ZoomParallaxImage;
	index: number;
	boxClass: string;
	maxScale: number;
	progress: ReturnType<typeof useSpring>;
	onImageClick?: (index: number) => void;
}

function ParallaxFrame({
	image,
	index,
	boxClass,
	maxScale,
	progress,
	onImageClick,
}: ParallaxFrameProps) {
	const scale = useTransform(progress, [0, 1], [1, maxScale]);

	return (
		<motion.div
			style={{ scale }}
			className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform"
		>
			<div
				onClick={onImageClick ? () => onImageClick(index) : undefined}
				role={onImageClick ? 'button' : undefined}
				tabIndex={onImageClick ? 0 : undefined}
				onKeyDown={
					onImageClick
						? (e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault();
									onImageClick(index);
								}
							}
						: undefined
				}
				className={`group relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xl pointer-events-auto ${boxClass} ${
					onImageClick ? 'cursor-pointer' : ''
				}`}
			>
				<img
					src={image.src || '/placeholder.svg'}
					alt={image.alt || image.title || `Parallax image ${index + 1}`}
					className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
					loading={index < 4 ? 'eager' : 'lazy'}
					decoding="async"
				/>
				{(image.title || image.category) && (
					<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 sm:p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
						{image.category && (
							<span className="inline-block rounded-full bg-black/60 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-white backdrop-blur-xs">
								{image.category}
							</span>
						)}
						{image.title && (
							<p className="mt-0.5 line-clamp-1 font-head text-[11px] sm:text-xs font-semibold text-white">
								{image.title}
							</p>
						)}
					</div>
				)}
			</div>
		</motion.div>
	);
}

export function ZoomParallax({
	images,
	sectionLabel,
	onImageClick,
}: ZoomParallaxProps) {
	const container = useRef<HTMLDivElement | null>(null);
	const { scrollYProgress } = useScroll({
		target: container,
		offset: ['start start', 'end end'],
	});

	const smoothProgress = useSpring(scrollYProgress, {
		stiffness: 140,
		damping: 26,
		mass: 0.2,
	});

	const cueOpacity = useTransform(smoothProgress, [0, 0.18], [1, 0]);

	// Skip parallax when fewer than 2 images are available
	const visibleImages = (images || []).filter((img) => Boolean(img?.src)).slice(0, 7);
	if (visibleImages.length < 2) {
		return null;
	}

	const layout = getLayoutForCount(visibleImages.length);
	const trackHeightClass =
		visibleImages.length <= 2
			? 'h-[155vh]'
			: visibleImages.length <= 4
				? 'h-[185vh]'
				: 'h-[225vh]';

	return (
		<div ref={container} className={`relative w-full ${trackHeightClass}`}>
			<div className="sticky top-[132px] h-[calc(100vh-132px)] w-full overflow-hidden">
				<motion.div
					style={{ opacity: cueOpacity }}
					className="pointer-events-none absolute top-3 inset-x-0 z-20 flex justify-center"
				>
					<span className="rounded-full bg-[var(--bg-surface)]/90 border border-[var(--border-hairline)] px-3.5 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)] backdrop-blur-sm shadow-2xs">
						Scroll to Zoom{sectionLabel ? ` · ${sectionLabel}` : ''}
					</span>
				</motion.div>

				{visibleImages.map((image, index) => {
					const slot = layout[index % layout.length];
					return (
						<ParallaxFrame
							key={`${image.src}-${index}`}
							image={image}
							index={index}
							boxClass={slot.boxClass}
							maxScale={slot.maxScale}
							progress={smoothProgress}
							onImageClick={onImageClick}
						/>
					);
				})}
			</div>
		</div>
	);
}

export default ZoomParallax;
