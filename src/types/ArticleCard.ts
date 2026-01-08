import { EventRegistryArticle } from './EventRegistryArticle';

export interface ArticleCardProps {
  article: EventRegistryArticle;
  searchText?: string;
  handleClick?: (article: EventRegistryArticle) => void;
  loading?: boolean;
}

