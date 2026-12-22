'use client';

import { switchedKey } from '@/lib/visits';
import { copy, languageCookie, type Locale } from '@/lib/locale';

export default function Language({ lang }: { lang: Locale }) {
	return (
		<select className="language" aria-label={copy(lang,'언어','Language','言語', 'Idioma')} value={lang}
			onChange={event => {
				try { sessionStorage.setItem(switchedKey, event.target.value); } catch { /* Optional. */ }
				document.cookie = `${languageCookie}=${event.target.value}; Path=/; Max-Age=31536000; SameSite=Lax`;
				window.location.reload();
			}}>
			<option value="ko" lang="ko">한국어</option>
			<option value="en" lang="en">English</option>
			<option value="ja" lang="ja">日本語</option>
			<option value="es" lang="es">Español</option>
		</select>
	);
}
