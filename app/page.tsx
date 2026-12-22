import { menuLocale } from '@/lib/menu-locale';
import { copy } from '@/lib/locale';
import Link from 'next/link';
import Image from 'next/image';
import { getMonthlyWines } from '@/lib/api';
import MonthlyWineList from '@/components/MonthlyWineList';
import SectionHead from '@/components/SectionHead';
import Icon from '@/components/Icon';

export const revalidate = 86400;

const INDEX = [
	{ no: '01', href: '/tapas', title: 'MENU' },
	{ no: '02', href: '/wines/conventional', title: 'WINE LIST' },
	// 대소문자는 쓴 그대로 보여준다 ('by the' 는 소문자)
	{ no: '03', href: '/wines/glass', title: 'WINE by the GLASS' },
];

export default async function HomePage() {
	const lang = await menuLocale();
	const spanish = ['Carta', 'Vinos por botella', 'Vinos por copa'];
	const japanese = ['お料理', 'ボトルワイン', 'グラスワイン'];
	const monthlyWines = await getMonthlyWines(lang).catch(() => []);

	return (
		<div className='page home'>
			<h1 className='home-brand'>
				<Image
					src='/images/logo_newmain.png'
					alt='금나리 GEUMNALEE TAPAS BAR'
					width={622}
					height={622}
					style={{ width: '96px', height: 'auto' }}
					priority
				/>
			</h1>

			<nav className='index' aria-label={copy(lang,'메뉴판','Menu','メニュー', 'Carta')}>
				{INDEX.map((row, i) => (
					<Link key={row.href} className='index-row' href={row.href}>
						<span className='index-no'>{row.no}</span>
						<span className='index-title'>{lang === 'ja' ? japanese[i] : lang === 'es' ? spanish[i] : row.title}</span>
						<Icon name='arrow-right' className='index-arrow' />
					</Link>
				))}
			</nav>

			<Link className='somm-entry' href='/recommend'>
				<span className='stack'>
					<span className='title-by'>
						<span className='somm-entry-title'>{copy(lang,'AI 소믈리에 금나리','AI Sommelier','AIソムリエ', 'Sumiller de IA')}</span>
						<span className='by-line'>by ChatGPT</span>
					</span>
					<span className='somm-entry-sub'>{copy(lang,'취향과 곁들일 음식으로 와인 추천받기','Find a wine to pair with your food','お料理とお好みに合うワインを探す', 'Encuentra un vino para tu plato')}</span>
				</span>
				<Icon name='arrow-right' />
			</Link>

			<div className='perk'>
				<Image
					src='/images/logo_naver.jpeg'
					alt=''
					width={300}
					height={300}
					style={{ width: '24px', height: 'auto', flex: 'none' }}
				/>
				<p className='stack'>
					<span className='perk-label'>{copy(lang,'네이버 영수증 리뷰 작성 시','Leave a Naver receipt review','NAVERでレシートレビューを投稿すると', 'Al publicar una reseña con tu recibo en Naver')}</span>
					<span className='perk-main'>
						<strong>{copy(lang,'5,000원','₩5,000','5,000ウォン', '₩5.000')}</strong> {copy(lang,'할인','off','割引', 'de descuento')}
					</span>
				</p>
			</div>

			{monthlyWines.length > 0 && (
				<section className='monthly' aria-labelledby='monthly-h'>
					<SectionHead id='monthly-h' title={lang === 'es' ? 'Vino del mes' : 'Wine of the Month'} ko={copy(lang,'이 달의 와인','','今月のワイン', '')} />
					<MonthlyWineList items={monthlyWines} />
				</section>
			)}

			<p className='home-foot'>GEUMNALEE · TAPAS BAR</p>
		</div>
	);
}
