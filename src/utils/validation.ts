import {UZBEKISTAN_REGIONS} from '../data/regions';

export interface CandidateInfo {
  name: string;
  telegram: string;
  region: string;
  district: string;
}

export type CandidateErrors = Partial<Record<keyof CandidateInfo, string>>;

export const TELEGRAM_REGEX = /^@[a-zA-Z0-9_]{5,32}$/;

export function validateName(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Ism va familiyangizni kiriting';
  }
  if (trimmed.length < 3) {
    return "Ism va familiya kamida 3 ta belgidan iborat bo'lishi kerak";
  }
  if (trimmed.length > 100) {
    return 'Ism va familiya 100 ta belgidan oshmasligi kerak';
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return "Ism va familiyangizni to'liq kiriting (masalan: Ali Valiyev)";
  }
  return undefined;
}

export function validateTelegram(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Telegram username kiriting';
  }
  if (!trimmed.startsWith('@')) {
    return 'Telegram username @ belgisi bilan boshlanishi kerak (masalan: @ali_valiyev)';
  }
  const handle = trimmed.slice(1);
  if (!/^[a-zA-Z0-9_]*$/.test(handle)) {
    return 'Username faqat lotin harflari (a-z), raqamlar (0-9) va pastki chiziq (_) dan iborat bo‘lishi kerak';
  }
  if (handle.length < 5 || handle.length > 32) {
    return "@ belgisidan keyin kamida 5 ta, ko'pi bilan 32 ta belgi bo'lishi kerak";
  }
  if (!TELEGRAM_REGEX.test(trimmed)) {
    return "Telegram username formati noto'g'ri";
  }
  return undefined;
}

export function validateRegion(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Viloyatni tanlang';
  }
  if (!(UZBEKISTAN_REGIONS as readonly string[]).includes(trimmed)) {
    return "Ro'yxatdan to'g'ri viloyatni tanlang";
  }
  return undefined;
}

export function validateDistrict(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Tuman yoki shahar nomini kiriting';
  }
  if (trimmed.length < 2) {
    return "Tuman yoki shahar nomi kamida 2 ta belgidan iborat bo'lishi kerak";
  }
  if (trimmed.length > 80) {
    return 'Tuman yoki shahar nomi 80 ta belgidan oshmasligi kerak';
  }
  return undefined;
}

export function validateCandidateInfo(info: CandidateInfo): CandidateErrors {
  const errors: CandidateErrors = {};
  const nameErr = validateName(info.name);
  if (nameErr) errors.name = nameErr;

  const telegramErr = validateTelegram(info.telegram);
  if (telegramErr) errors.telegram = telegramErr;

  const regionErr = validateRegion(info.region);
  if (regionErr) errors.region = regionErr;

  const districtErr = validateDistrict(info.district);
  if (districtErr) errors.district = districtErr;

  return errors;
}
