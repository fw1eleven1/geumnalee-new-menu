import { menuLocale } from '@/lib/menu-locale';
import { copy } from '@/lib/locale';
import { getTapas } from '@/lib/api';
import RecommendForm from '@/components/RecommendForm';
import type { TapasOption } from '@/components/RecommendForm';

export const revalidate = 86400; // 24시간마다 재검증

export default async function RecommendPage() {
	const lang = await menuLocale();
	const tapasData = await getTapas(undefined, lang);
	const tapasOptions: TapasOption[] = tapasData.map((t) => ({
		id: t.id,
		option: t.translation?.name || t.name,
		value: t.name,
		category: t.category,
	}));

	return (
		<div className='page somm'>
			<div id='somm-top'>
				<div className='title-by'>
					<h1 className='somm-title'>{copy(lang, 'AI 소믈리에 금나리', 'AI Sommelier', 'AIソムリエ', 'Sumiller de IA')}</h1>
					<span className='by-line'>by ChatGPT</span>
				</div>
				<p className='somm-lead'>
					{copy(lang, '와인 타입과 곁들일 음식을 알려주시면 금나리의 와인 리스트에서 어울리는 와인을 골라 드려요.', 'Choose a wine style and a dish. We’ll suggest bottles from our list to match your taste.', 'ワインの種類とお料理を選ぶと、お好みに合う一本を当店のワインリストからご提案します。', 'Elige un tipo de vino y un plato. Te recomendaremos vinos de nuestra carta que combinen con tu comida y se adapten a tus gustos.')}
				</p>
			</div>

			{/* 클라이언트 컴포넌트 - 폼 및 상호작용 */}
			<RecommendForm lang={lang} initialTapasOptions={tapasOptions} />
		</div>
	);
}
