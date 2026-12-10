"use client";

import { useEffect, useRef } from "react";
import { warmCvService } from "@/src/lib/cv.api";

// Once per page load, shared by every caller: the GPU only needs one nudge.
let warmed = false;

/**
 * Start waking the Guestimator's GPU as soon as the element is on screen.
 *
 * A cold start is 2 to 3 minutes of Modal finding a GPU and restoring the
 * snapshot (measured 2026-12-11), so waiting for the dialog to open leaves
 * most of it for the visitor to sit through. A visitor who scrolls to the
 * "Try it live" button is the likely user; starting here buys the time they
 * spend reading the card. Costs one short GPU spin-up (a few cents) per
 * visitor who reaches the card, whether or not they run a match.
 */
export function useWarmWhenVisible<T extends Element>() {
	const ref = useRef<T>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element || warmed || typeof IntersectionObserver === "undefined") return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (warmed || !entries.some((entry) => entry.isIntersecting)) return;
				warmed = true;
				observer.disconnect();
				void warmCvService();
			},
			{ threshold: 0.5 },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return ref;
}
