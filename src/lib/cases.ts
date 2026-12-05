import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

export type CaseData = CollectionEntry<'cases'>['data'];
export type CaseCopy = CollectionEntry<'caseCopy'>['data'];
export type Case = { slug: string; data: CaseData; copy: CaseCopy };

/** Todos os cases no idioma pedido, na ordem definida em `order`. */
export async function getCases(lang: Lang): Promise<Case[]> {
  const all = await getCollection('cases');
  const list = await Promise.all(
    all.map(async (c) => {
      const copy = await getEntry('caseCopy', `${c.id}/${lang}`);
      if (!copy) throw new Error(`Falta o arquivo src/content/cases/${c.id}/${lang}.mdx`);
      return { slug: c.id, data: c.data, copy: copy.data };
    }),
  );
  return list.sort((a, b) => a.data.order - b.data.order);
}
