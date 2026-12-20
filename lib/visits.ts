export const idleMs = 60 * 60 * 1000;
export const visitCookie = 'gn-menu-visit';
export const optOutCookie = 'gn-no-stats';
export const switchedKey = 'gn-language-switch';
export const pages = ['/', '/tapas', '/wines/conventional', '/wines/natural', '/wines/glass', '/recommend'];
export const isId = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v);

export function continuingVisit(value: string, now: number) {
	const [id, timestamp] = value.split('.');
	const age = now - Number(timestamp);
	return isId(id) && age >= 0 && age < idleMs ? id : null;
}

// Keep the visitor's first language, even if the menu fell back to English.
export function browserLanguage(tag: string) {
	try {
		const locale = new Intl.Locale(tag.trim().replaceAll('_', '-'));
		if (locale.language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-Hans';
		return /^[a-z]{2,3}$/.test(locale.language) && locale.language !== 'und' ? locale.language : 'unknown';
	} catch {
		return 'unknown';
	}
}

export function deviceType(ua: string, touch: boolean) {
	if (/ipad|tablet|kindle|silk/i.test(ua) || (/Macintosh/i.test(ua) && touch) ||
		(/Android/i.test(ua) && !/mobile/i.test(ua))) return 'tablet';
	return /mobile|iphone|ipod/i.test(ua) ? 'mobile' : 'desktop';
}
