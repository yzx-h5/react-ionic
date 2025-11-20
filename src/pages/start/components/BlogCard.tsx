import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export interface BlogCardProps {
  id?: number;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
}

export function BlogCard({ title, excerpt, date, readTime, category, image }: BlogCardProps) {
  return (
    <article className="start-blog-card">
      <div className="start-blog-card__image">
        <ImageWithFallback src={image} alt={title} />
        <span className="start-blog-card__category">{category}</span>
      </div>

      <div className="start-blog-card__body">
        <h3>{title}</h3>
        <p>{excerpt}</p>

        <div className="start-blog-card__meta">
          <span>
            <Calendar size={14} />
            {date}
          </span>
          <span>
            <Clock size={14} />
            {readTime}
          </span>
        </div>

        <button type="button" className="start-blog-card__cta">
          阅读更多
          <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}

