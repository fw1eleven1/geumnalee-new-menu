export type Locale = 'ko' | 'en' | 'ja' | 'es';
export const languageCookie = 'geumnalee-lang';

export function selectLocale(saved?: string, accept = ''): Locale {
	if (saved === 'ko' || saved === 'en' || saved === 'ja' || saved === 'es') return saved;
	const preferences = accept.toLowerCase().split(',').map(entry => {
		const [tag, weight] = entry.trim().split(/\s*;\s*q=/);
		return { lang: tag.split('-')[0], weight: Number(weight ?? 1) };
	}).filter(p => p.lang && p.lang !== '*' && p.weight > 0).sort((a,b) => b.weight - a.weight);
	for (const { lang } of preferences) {
		if (lang === 'ko' || lang === 'en' || lang === 'ja' || lang === 'es') return lang;
	}
	return preferences.length ? 'en' : 'ko';
}

export function copy(lang: Locale, ko: string, en: string, ja: string, es: string) {
	return { ko, en, ja, es }[lang];
}
