import { useEffect } from "react";

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"];
const CHECK_INTERVAL_MS = 1_000;

/** Calls `onIdle` once `minutes` pass without input; 0 disables the timer. */
export function useIdleLock(minutes: number, onIdle: () => void) {
	useEffect(() => {
		if (minutes <= 0) return;
		const delay = minutes * 60_000;
		// Wall-clock based rather than one long setTimeout: a timeout is paused
		// while the machine sleeps, which would postpone the lock past wake-up.
		let lastActivity = Date.now();
		let fired = false;
		function onActivity() {
			lastActivity = Date.now();
			fired = false;
		}
		const interval = setInterval(() => {
			if (fired || Date.now() - lastActivity < delay) return;
			fired = true;
			onIdle();
		}, CHECK_INTERVAL_MS);
		for (const ev of ACTIVITY_EVENTS) {
			window.addEventListener(ev, onActivity, { passive: true, capture: true });
		}
		return () => {
			clearInterval(interval);
			for (const ev of ACTIVITY_EVENTS) {
				window.removeEventListener(ev, onActivity, { capture: true });
			}
		};
	}, [minutes, onIdle]);
}
