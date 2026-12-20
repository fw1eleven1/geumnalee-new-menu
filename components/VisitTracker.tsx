'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { languageCookie, type Locale } from '@/lib/locale';
import { idleMs, optOutCookie, pages, switchedKey, visitCookie, continuingVisit } from '@/lib/visits';

function cookie(key: string) {
	return document.cookie.split('; ').find(s => s.startsWith(key + '='))?.slice(key.length + 1) ?? '';
}

export default function VisitTracker({ lang }: { lang: Locale }) {
	const path = usePathname();
	const previous = useRef('');
	useEffect(() => {
		if (!pages.includes(path)) return;
		const mode = new URLSearchParams(location.search).get('stats');
		if (mode === 'off' || mode === 'on') {
			document.cookie = `${optOutCookie}=1; Path=/; SameSite=Lax; Max-Age=${mode === 'off' ? 31536000 : 0}`;
		}
		if (mode === 'off' || cookie(optOutCookie) || !navigator.cookieEnabled) return;
		let lastWrite = 0;
		let trailing: number | undefined;
		let lastActivity = 0;
		function record(view: boolean, now = Date.now()) {
			if (document.visibilityState !== 'visible') return;
			if (!view && now === lastWrite) return;
			const track = () => {
				if (cookie(optOutCookie)) return;
				const raw = cookie(visitCookie);
				const previousTime = Number(raw.split('.')[1]);
				if (!view && previousTime > now) return;
				const current = continuingVisit(raw, now);
				const id = current ?? crypto.randomUUID();
				// Renew only on actual interaction, never on a background timer.
				if (now >= previousTime || !current) {
					document.cookie = `${visitCookie}=${id}.${now}; Path=/; SameSite=Lax; Max-Age=${idleMs / 1000}`;
				}
				lastWrite = now;
				if ((!view && current) || !cookie(visitCookie)) return;
				let changed = false;
				try {
					changed = sessionStorage.getItem(switchedKey) === lang;
					sessionStorage.removeItem(switchedKey);
				} catch { /* Storage is optional. */ }
				void fetch('/api/visits', {
					method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						id, event: crypto.randomUUID(), path, lang, changed,
						saved: cookie(languageCookie) === lang, browser: navigator.language,
						touch: navigator.maxTouchPoints > 1,
					}),
				}).catch(() => {});
			};
			// Share the same visit if two tabs open together.
			if (navigator.locks) void navigator.locks.request('gn-visit', track).catch(() => {});
			else track();
		}
		function show() {
			if (document.visibilityState !== 'visible') return;
			const view = previous.current !== path;
			previous.current = path;
			record(view);
		}
		function activity(event: Event) {
			if (!event.isTrusted || document.visibilityState !== 'visible') return;
			lastActivity = Date.now();
			window.clearTimeout(trailing);
			// Coalesce continuous scrolling. The final write uses the event time, not the timer time.
			if (lastActivity - lastWrite < 1000) {
				trailing = window.setTimeout(() => record(false, lastActivity), 200);
			} else record(false, lastActivity);
		}
		const events = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'];
		show();
		document.addEventListener('visibilitychange', show);
		for (const name of events) window.addEventListener(name, activity, { passive: true, capture: true });
		return () => {
			window.clearTimeout(trailing);
			document.removeEventListener('visibilitychange', show);
			for (const name of events) window.removeEventListener(name, activity, true);
		};
	}, [path, lang]);
	return null;
}
