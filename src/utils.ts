import { Step } from './types';

const num = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

export const padZero = (n: number): string => String(n).padStart(2, '0');

export function dishCount(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  let word = 'блюд';
  if (mod100 >= 11 && mod100 <= 14) {
    word = 'блюд';
  } else if (mod10 === 1) {
    word = 'блюдо';
  } else if (mod10 >= 2 && mod10 <= 4) {
    word = 'блюда';
  }
  return `${n} ${word}`;
}

export function coverCountText(n: number): string {
  const words: Record<number, string> = {
    1: 'Одно блюдо',
    2: 'Два блюда',
    3: 'Три блюда',
    4: 'Четыре блюда',
    5: 'Пять блюд',
    6: 'Шесть блюд',
    7: 'Семь блюд',
    8: 'Восемь блюд',
    9: 'Девять блюд',
    10: 'Десять блюд',
    11: 'Одиннадцать блюд',
    12: 'Двенадцать блюд',
  };
  if (words[n]) {
    return `${words[n]} для овощерезки: от оливье до хрустящего батата.`;
  }
  return `${dishCount(n)} для овощерезки: от оливье до хрустящего батата.`;
}

export function scaleQty(raw: string, count: number): string {
  const m = raw.match(/^(до )?([\d\s]+(?:,\d+)?) (г|мл)(?: · (\d+) шт\.)?$/u);
  if (!m) return raw;
  const grams = (Number(m[2].replace(/\s/g, '').replace(',', '.')) * count) / 4;
  const pieces = m[4] ? (Number(m[4]) * count) / 4 : 0;
  return `${m[1] || ''}${num.format(grams)} ${m[3]}${
    pieces && Number.isInteger(pieces) ? ` · ${pieces} шт.` : ''
  }`;
}

export function scaledStep(step: Step, count: number): string {
  if (step.scale_oil || /\b(12|13) г масла\b/.test(step.body)) {
    return step.body.replace(/\b(12|13) г масла/g, (_, grams) => {
      const scaledGrams = (Number(grams) * count) / 4;
      return `${num.format(scaledGrams)} г масла`;
    });
  }
  return step.body;
}

