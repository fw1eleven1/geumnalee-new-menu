import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { languageCookie, selectLocale } from './locale';

export const menuLocale = cache(async () => {
	const [jar, request] = await Promise.all([cookies(), headers()]);
	return selectLocale(jar.get(languageCookie)?.value, request.get('accept-language') ?? '');
});
