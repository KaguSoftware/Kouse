import { getLocales, useLocales } from 'expo-localization';
import i18next from 'i18next';
import { useEffect } from 'react';
import { initReactI18next, useTranslation } from 'react-i18next';

import en from './locales/en.json';
import tr from './locales/tr.json';

export const LANGUAGES = ['en', 'tr'] as const;
export type Language = (typeof LANGUAGES)[number];

export function pickLanguage(phoneLanguages: readonly (string | null)[]): Language {
  const match = phoneLanguages.find((code) => LANGUAGES.includes(code as Language));
  return (match as Language | undefined) ?? 'en';
}

const phoneLanguage = () => pickLanguage(getLocales().map((locale) => locale.languageCode));

i18next.use(initReactI18next).init({
  lng: phoneLanguage(),
  fallbackLng: 'en',
  resources: {},
  interpolation: { escapeValue: false },
  initAsync: false,
});

type Texts = Record<string, string>;
// "items_one" and "items_other" are both used as t('items', { count }).
type Key<T> = keyof T extends infer K ? (K extends `${infer Base}_${'one' | 'other'}` ? Base : K & string) : never;
type Values = Record<string, string | number>;

/**
 * Registers a module's texts and returns its typed hook. Every module keeps its own en.json and tr.json.
 * A key that is missing from the Turkish file is a type error.
 */
export function defineTexts<T extends Texts>(module: string, texts: { en: T; tr: { [K in keyof T]: string } }) {
  for (const language of LANGUAGES) i18next.addResourceBundle(language, module, texts[language], true, true);

  return function useTexts() {
    const { t } = useTranslation(module);
    // i18next's own key types don't know this module, and `Key` is stricter.
    const translate = t as unknown as (key: string, values?: Values) => string;
    return (key: Key<T>, values?: Values) => translate(key, values);
  };
}

/** The language in use, for formatting money and dates. */
export function useLanguage(): Language {
  return useTranslation().i18n.language as Language;
}

/** Follows the phone when its language changes while the app is open. Used once, by the root layout. */
export function useFollowPhoneLanguage() {
  const language = pickLanguage(useLocales().map((locale) => locale.languageCode));
  useEffect(() => {
    if (i18next.language !== language) i18next.changeLanguage(language);
  }, [language]);
}

/** Texts of the app's own frame: the Home tab and the error screen. */
export const useAppTexts = defineTexts('app', { en, tr });
