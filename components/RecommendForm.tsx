'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { copy, type Locale } from '@/lib/locale';
import { getWines } from '@/lib/api';
import type { Wine } from '@/types';
import WineCard from './WineCard';
import SectionHead from './SectionHead';
import Icon from './Icon';
import SelectSheet from './SelectSheet';

export interface TapasOption {
	id: string;
	option: string;
	value: string;
	category?: 'main' | 'side';
}

interface MySelect {
	category: 'conventional' | 'natural';
	wine: string;
	body: string;
	taste: string;
	tapas?: string;
	tapas2?: string;
}

interface RecommendFormProps {
	lang: Locale;
	initialTapasOptions: TapasOption[];
}

const AI_URL = 'https://asia-northeast3-geumnalee.cloudfunctions.net/recommendAI/api/recommend';

const WINE_API_TYPE: Record<string, string> = { red: 'Red', white: 'White', orange: 'Orange', sparkling: 'Sparkling' };

// 메뉴 상세 시트에서 넘어오면 ?tapas=<id> 로 첫 번째 음식을 미리 고른다
const noopSubscribe = () => () => {};
const readPrefill = () => new URLSearchParams(window.location.search).get('tapas');

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function RecommendForm({ initialTapasOptions, lang }: RecommendFormProps) {
	const t = (ko: string, en: string, ja: string, es: string) => copy(lang, ko, en, ja, es);
	const WINE_TYPES = [
		{ value: 'red', label: t('레드', 'Red', '赤', 'Tinto') },
		{ value: 'white', label: t('화이트', 'White', '白', 'Blanco') },
		{ value: 'orange', label: t('오렌지', 'Orange', 'オレンジ', 'Naranja'), only: 'natural' },
		{ value: 'sparkling', label: t('스파클링', 'Sparkling', 'スパークリング', 'Espumoso'), only: 'conventional' },
	] as const;

	const BODIES = [
		{ value: '가벼운 바디감', label: t('가벼운', 'Light', '軽め', 'Ligero') },
		{ value: '적당한 바디감', label: t('적당한', 'Medium', '中程度', 'Medio') },
		{ value: '묵직한 바디감', label: t('묵직한', 'Full', '重め', 'Con cuerpo') },
	];

	const TASTES = [
		{ value: '', label: t('상관없음', 'No preference', 'おまかせ', 'Me da igual') },
		{ value: 'acid', label: t('산미', 'Acidity', '酸味', 'Acidez') },
		{ value: 'tannin', label: t('탄닌감', 'Tannins', 'タンニン', 'Taninos') },
		{ value: 'sweet', label: t('단맛', 'Sweetness', '甘み', 'Dulzor') },
	];

	const [myselect, setMyselect] = useState<MySelect>({
		category: 'conventional',
		wine: 'red',
		body: '묵직한 바디감', // 기존 셀렉트에서 처음 보이던 값
		taste: '',
	});
	const prefill = useSyncExternalStore(noopSubscribe, readPrefill, () => null);
	const [tapasPick, setTapasPick] = useState<string | null>(null);
	const [tapas2Id, setTapas2Id] = useState('');
	const [fieldError, setFieldError] = useState(false);
	const [requestError, setRequestError] = useState('');
	const [recommended, setRecommended] = useState<{ wine: Wine; reason: string }[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const resultRef = useRef<HTMLDivElement>(null);
	const tapasRef = useRef<HTMLButtonElement | null>(null);

	const tapasId =
		tapasPick ?? (prefill && initialTapasOptions.some((o) => o.id === prefill) ? prefill : '');
	const tapas = initialTapasOptions.find((o) => o.id === tapasId) ?? null;
	const tapas2 = initialTapasOptions.find((o) => o.id === tapas2Id) ?? null;

	const sendToAI = async () => {
		if (isLoading) return;

		setRequestError('');
		setRecommended([]);

		if (!tapas) {
			setFieldError(true);
			tapasRef.current?.focus();
			return;
		}
		setFieldError(false);

		const selected = {
			...myselect,
			locale: lang,
			tapas: tapas.value,
			tapas2: tapas2?.value,
		};

		setIsLoading(true);

		try {
			const response = await fetch(AI_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(selected),
			});

			const json = await response.json();

			if (!response.ok || json.result !== 'success' || json.locale !== lang || !Array.isArray(json.recommendations)) {
				setRequestError(t('추천을 받지 못했어요. 잠시 후 다시 시도해 주세요.', 'We couldn’t find a pairing. Please try again shortly.', 'おすすめを取得できませんでした。しばらくしてからお試しください。', 'No hemos podido encontrar un maridaje. Inténtalo de nuevo en unos instantes.'));
				return;
			}

			const wines = await getWines(myselect.category, WINE_API_TYPE[myselect.wine], lang);
			const picks: { wine: Wine; reason: string }[] = [];
			for (const item of json.recommendations) {
				const wine = wines.find(w => w.id === item.wineId);
				if (!wine || picks.some(p => p.wine.id === wine.id) || typeof item.reason !== 'string' || !item.reason.trim()) break;
				picks.push({ wine, reason: item.reason });
			}
			if (!picks.length || picks.length > 3 || picks.length !== json.recommendations.length) {
				setRequestError(t('현재 판매 중인 와인으로 추천을 확인하지 못했어요. 다시 시도해 주세요.', 'Availability has changed. Please try again.', '在庫状況が変わりました。もう一度お試しください。', 'Ha cambiado la disponibilidad de los vinos. Vuelve a intentarlo.'));
				return;
			}
			setRecommended(picks);
		} catch (err) {
			console.error(err);
			setRequestError(t('추천을 받지 못했어요. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.', 'Check your connection and try again.', '通信環境をご確認のうえ、もう一度お試しください。', 'Comprueba tu conexión y vuelve a intentarlo.'));
		} finally {
			setIsLoading(false);
		}
	};

	const updateSelect = (key: keyof MySelect, value: string) => {
		setMyselect((prev) => {
			const updated = { ...prev, [key]: value } as MySelect;

			if (key === 'category') {
				if (prev.wine === 'orange' && value === 'conventional') updated.wine = 'red';
				if (prev.wine === 'sparkling' && value === 'natural') updated.wine = 'red';
			}

			return updated;
		});
	};

	const handleTapas = (id: string) => {
		setTapasPick(id);
		if (id && id === tapas2Id) setTapas2Id('');
		if (id) setFieldError(false);
	};

	useEffect(() => {
		if (isLoading || recommended.length) {
			resultRef.current?.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
		}
	}, [isLoading, recommended]);

	const resetRecommend = () => {
		setRecommended([]);
		document.getElementById('somm-top')?.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth' });
	};

	// 음식 목록은 구분 없이 하나로 (메뉴 페이지와 같은 순서: 메인 → 사이드)
	const orderedTapas = [
		...initialTapasOptions.filter((o) => o.category !== 'side'),
		...initialTapasOptions.filter((o) => o.category === 'side'),
	];
	const tapasOptions = (otherId: string, note: string) =>
		orderedTapas.map((o) => ({
			value: o.id,
			label: o.option,
			disabled: o.id === otherId,
			note: o.id === otherId ? note : undefined,
		}));

	return (
		<>
			<form
				className='form'
				noValidate
				onSubmit={(e) => {
					e.preventDefault();
					sendToAI();
				}}>
				<fieldset>
					<legend>{t('와인 타입', 'Wine type', 'ワインの種類', 'Tipo de vino')}</legend>
					<div className='seg'>
						{WINE_TYPES.filter((t) => !('only' in t) || t.only === myselect.category).map((t) => (
							<label key={t.value} className='choice'>
								<input
									type='radio'
									name='wine'
									value={t.value}
									checked={myselect.wine === t.value}
									onChange={() => updateSelect('wine', t.value)}
								/>
								<span>{t.label}</span>
							</label>
						))}
					</div>
				</fieldset>

				<div className={`field${fieldError ? ' is-error' : ''}`}>
					<label className='label' id='tapas1-label' htmlFor='tapas1'>
						{t('곁들일 음식', 'Dish', 'お料理', 'Plato')}<span className='req'>{t('필수', 'Required', '必須', 'Obligatorio')}</span>
					</label>
					<SelectSheet
						closeLabel={t('닫기', 'Close', '閉じる', 'Cerrar')}
						id='tapas1'
						labelId='tapas1-label'
						title={t('곁들일 음식', 'Dish', 'お料理', 'Plato')}
						value={tapasId}
						placeholder={t('음식을 선택해 주세요', 'Choose a dish', '料理を選んでください', 'Elige un plato')}
						options={tapasOptions(tapas2Id, t('추가 음식으로 선택됨', 'Selected as second dish', '追加のお料理で選択済み', 'Ya elegido como segundo plato'))}
						onChange={handleTapas}
						describedBy={fieldError ? 'tapas1-err' : undefined}
						triggerRef={tapasRef}
					/>
					{fieldError && (
						<p className='field-error' id='tapas1-err'>
							<Icon name='alert' />
							<span>{t('곁들일 음식을 한 가지 골라 주세요. 음식에 맞춰 와인을 추천해 드려요.', 'Choose a dish so we can suggest a pairing.', 'お料理を一品選んでください。', 'Elige un plato para que podamos recomendarte un vino.')}</span>
						</p>
					)}
				</div>

				<div className='field'>
					<label className='label' id='tapas2-label' htmlFor='tapas2'>
						{t('추가 음식', 'Second dish', 'もう一品', 'Segundo plato')}<span className='opt'>{t('선택', 'Optional', '任意', 'Opcional')}</span>
					</label>
					<SelectSheet
						closeLabel={t('닫기', 'Close', '閉じる', 'Cerrar')}
						id='tapas2'
						labelId='tapas2-label'
						title={t('추가 음식', 'Second dish', 'もう一品', 'Segundo plato')}
						value={tapas2Id}
						placeholder={t('선택 안 함', 'None', '選択しない', 'Ninguno')}
						emptyLabel={t('선택 안 함', 'None', '選択しない', 'Ninguno')}
						options={tapasOptions(tapasId, t('곁들일 음식으로 선택됨', 'Already selected', '選択済み', 'Ya elegido como primer plato'))}
						onChange={setTapas2Id}
					/>
				</div>

				<fieldset>
					<legend>{t('바디감', 'Body', 'ボディ', 'Cuerpo')}</legend>
					<div className='seg'>
						{BODIES.map((b) => (
							<label key={b.value} className='choice'>
								<input
									type='radio'
									name='body'
									value={b.value}
									checked={myselect.body === b.value}
									onChange={() => updateSelect('body', b.value)}
								/>
								<span>{b.label}</span>
							</label>
						))}
					</div>
				</fieldset>

				<fieldset>
					<legend>
						{t('더 원하는 맛', 'Taste preference', 'お好みの味わい', '¿Qué prefieres destacar?')}<span className='opt'>{t('선택', 'Optional', '任意', 'Opcional')}</span>
					</legend>
					<div className='picks'>
						{TASTES.map((t) => (
							<label key={t.value || 'none'} className='choice'>
								<input
									type='radio'
									name='taste'
									value={t.value}
									checked={myselect.taste === t.value}
									onChange={() => updateSelect('taste', t.value)}
								/>
								<span>{t.label}</span>
							</label>
						))}
					</div>
				</fieldset>

				{requestError && (
					<p className='field-error' role='alert'>
						<Icon name='alert' />
						<span>{requestError}</span>
					</p>
				)}

				{!recommended.length && (
					<button className='btn btn-primary' type='submit' aria-busy={isLoading} disabled={isLoading}>
						{isLoading ? t('추천하는 중…', 'Finding wines…', '選んでいます…', 'Buscando vinos…') : t('와인 추천받기', 'Find my wines', 'おすすめを見る', 'Recomiéndame un vino')}
					</button>
				)}
			</form>

			<div ref={resultRef} aria-live='polite'>
				{isLoading && (
					<div className='loading'>
						<p className='loading-msg'>{t('AI 소믈리에 금나리가 답변을 작성하고 있어요…', 'Our AI sommelier is matching wines to your meal…', 'AIソムリエがお料理に合うワインを選んでいます…', 'Nuestro sumiller de IA está eligiendo los vinos que mejor van con tu comida…')}</p>
						<div className='loading-track' aria-hidden='true'>
							<i />
						</div>
						{[0, 1].map((i) => (
							<div key={i} className='skel' aria-hidden='true'>
								<div className='skel-lines'>
									<b />
									<b />
									<b />
									<b />
								</div>
								<span className='skel-bottle' />
							</div>
						))}
					</div>
				)}

				{!isLoading && recommended.length > 0 && (
					<section className='result' aria-labelledby='result-h'>
						<SectionHead id='result-h' title={lang === 'es' ? 'Para ti' : 'For You'} ko={t('금나리의 추천', '', 'おすすめのワイン', '')} />
						<ul className='wine-list' role='list'>
							{recommended.map(({ wine, reason }) => (
								<li key={wine.id}>
									<div className='answer'><strong>{wine.engName}</strong><br />{reason}</div>
									<WineCard wine={wine} idPrefix='rec' />
								</li>
							))}
						</ul>

						<button type='button' className='btn btn-ghost' onClick={resetRecommend}>
							{t('다시 추천받기', 'Try another pairing', 'もう一度選ぶ', 'Buscar otro maridaje')}
						</button>
					</section>
				)}
			</div>
		</>
	);
}
