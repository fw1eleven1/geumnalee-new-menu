import { copy } from '@/lib/locale';
import WineCard from './WineCard';
import type { MonthlyWineItem } from '@/types';
import { wineAnchor, won } from '@/lib/wine';

interface MonthlyWineListProps {
	items: MonthlyWineItem[];
}

// 홈의 '이 달의 와인' — 할인가를 보여주고, 누르면 보틀 리스트의 해당 와인으로 이동해 강조된다
export default function MonthlyWineList({ items }: MonthlyWineListProps) {
	return (
		<ul className='wine-list' role='list'>
			{items.map(({ id, discountRate, discountedPrice, wine: v }) => (
				<li key={id}>
					<WineCard
						wine={v}
						idPrefix='monthly'
						href={`/wines/conventional#${wineAnchor(v.id)}`}
						price={
							<>
								<span className='price-now'>{v.translation && '₩'}{won(discountedPrice, v.translation?.locale)}</span>
								{discountRate > 0 && (
									<>
										<s className='price-was'>
											<span className='sr-only'>{copy(v.translation?.locale ?? 'ko', '정가 ', 'Regular price ', '通常価格 ', 'Precio habitual ')}</span>
											{v.translation && '₩'}{won(v.price, v.translation?.locale)}
										</s>
										<span className='price-off'>{discountRate}% {copy(v.translation?.locale ?? 'ko', '할인', 'off', '割引', 'de descuento')}</span>
									</>
								)}
							</>
						}
					/>
				</li>
			))}
		</ul>
	);
}
