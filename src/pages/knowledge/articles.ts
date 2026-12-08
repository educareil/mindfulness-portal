export type Article = {
  id: string;
  title: string;
  summary: string | null;
  body: string | null;
  kind: 'article' | 'academic' | 'research_summary';
  source_name: string | null;
  source_url: string | null;
  source_year: number | null;
  author_name: string | null;
  audiences: string[];
  is_sample: boolean;
  published_at: string | null;
};

export const KINDS: Record<Article['kind'], string> = {
  article: 'מאמר',
  academic: 'חומר אקדמי',
  research_summary: 'סיכום מחקר',
};

export const ARTICLE_FIELDS =
  'id, title, summary, body, kind, source_name, source_url, source_year, author_name, audiences, is_sample, published_at';
