import { copy, type Locale } from '@/lib/locale';
import type { WineRating } from '@/types';

interface RatingProps {
	lang: Locale;
	rating: WineRating[];
	maxRating: number;
}

// 바디·산미·당도 — ●○ 대신 칸 막대 (칸 수 = maxRating)
export default function Rating({ lang, rating, maxRating }: RatingProps) {
	const labels: Record<string, string> = {
		바디: copy(lang, '바디', 'Body', 'ボディ', 'Cuerpo'),
		산미: copy(lang, '산미', 'Acidity', '酸味', 'Acidez'),
		당도: copy(lang, '당도', 'Sweetness', '甘み', 'Dulzor'),
	};
	const max = maxRating || 5;
	return (
		<div className='taste'>
			{rating.map((v, i) => (
				<div key={i} className='taste-item'>
					<span className='taste-label'>{labels[v.type] ?? v.type}</span>
					<span className='taste-bar' role='img' aria-label={lang === 'ko' ? `${v.type} ${max}단계 중 ${v.rating}` : `${labels[v.type] ?? v.type} ${v.rating} / ${max}`}>
						{Array.from({ length: max }, (_, ii) => (
							<i key={ii} className={ii < v.rating ? 'on' : undefined} />
						))}
					</span>
				</div>
			))}
		</div>
	);
}
