import { NextRequest } from 'next/server';
import { browserLanguage, deviceType, isId, optOutCookie, pages } from '@/lib/visits';

export async function POST(req: NextRequest) {
	const empty = () => new Response(null, { status: 204 });
	const url = process.env.MENU_STATS_SUPABASE_URL;
	const anon = process.env.MENU_STATS_ANON_KEY;
	const key = process.env.MENU_STATS_KEY;
	if (!url || !anon || !key || req.cookies.has(optOutCookie)) return empty();
	const ua = req.headers.get('user-agent') || '';
	if (!ua || /bot\b|crawler|spider|preview|facebookexternalhit|lighthouse|headlesschrome|curl\/|wget\//i.test(ua)) return empty();
	// Next.js can normalize loopback hosts in nextUrl. Match the actual public request host.
	const protocol = req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.slice(0, -1);
	const origin = protocol + '://' + req.headers.get('host');
	if (req.headers.get('origin') !== origin || !req.headers.get('content-type')?.startsWith('application/json')
		|| Number(req.headers.get('content-length')) > 1024) return new Response(null, { status: 400 });
	try {
		const data = await req.json().catch(() => null);
		if (!data || !isId(data.id) || !isId(data.event) || !pages.includes(data.path) ||
			!['ko', 'en', 'ja', 'es'].includes(data.lang)) return new Response(null, { status: 400 });
		const primary = req.headers.get('accept-language')?.split(/[,;]/)[0] || '';
		const result = await fetch(new URL('/rest/v1/rpc/record_menu_visit', url), {
			method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(4000),
			headers: { apikey: anon, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				p_key: key, p_visit: data.id, p_event: data.event, p_path: data.path,
				p_browser: browserLanguage(typeof data.browser === 'string' && data.browser ? data.browser : primary),
				p_display: data.lang, p_saved: data.saved === true, p_changed: data.changed === true,
				p_device: deviceType(ua, data.touch === true),
			}),
		});
		if (!result.ok) throw new Error();
		return empty();
	} catch {
		console.error('Menu statistics could not be saved');
		return new Response(null, { status: 503 });
	}
}
