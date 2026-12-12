import articlesData from '@/data/articles.json';
import type { Article } from '@/app/types/article';

// JSON imports are typed as plain string[], so TypeScript can't enforce the bullet
// counts. Warn during development if an article has the wrong number.
const SUMMARY_COUNT = 2;
const DETAILS_COUNT = 3;

export const articles: Article[] = articlesData;

if (process.env.NODE_ENV !== 'production') {
  for (const a of articles) {
    if (a.summary.length !== SUMMARY_COUNT || a.details.length !== DETAILS_COUNT) {
      console.warn(
        `[articles.json] Article ${a.id} ("${a.title}") should have ${SUMMARY_COUNT} summary ` +
          `and ${DETAILS_COUNT} details bullets; found ${a.summary.length} and ${a.details.length}.`,
      );
    }
  }
}
