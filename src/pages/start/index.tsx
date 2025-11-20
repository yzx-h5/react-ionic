import { IonContent, IonPage } from '@ionic/react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { BlogCard, BlogCardProps } from './components/BlogCard';
import './index.scss';

const blogPosts: BlogCardProps[] = [
  {
    id: 1,
    title: '深入理解React 19新特性',
    excerpt: '探索React 19带来的革命性更新，包括服务器组件、并发渲染优化等核心功能...',
    date: '2025-11-15',
    readTime: '8分钟',
    category: 'React',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
  },
  {
    id: 2,
    title: 'AI驱动的代码生成工具实践',
    excerpt: '如何利用大语言模型提升开发效率，从代码补全到自动化测试的完整解决方案...',
    date: '2025-11-10',
    readTime: '12分钟',
    category: '人工智能',
    image:
      'https://images.unsplash.com/photo-1697577418970-95d99b5a55cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  },
  {
    id: 3,
    title: '现代Web应用性能优化指南',
    excerpt: '从首屏加载到运行时性能，全方位优化Web应用，提升用户体验的实用技巧...',
    date: '2025-11-05',
    readTime: '10分钟',
    category: '性能优化',
    image:
      'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  },
  {
    id: 4,
    title: '微服务架构最佳实践',
    excerpt: '构建可扩展的微服务系统，从服务拆分到容器化部署的完整实践经验分享...',
    date: '2025-10-28',
    readTime: '15分钟',
    category: '架构',
    image:
      'https://images.unsplash.com/photo-1595623654300-b27329804025?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  },
  {
    id: 5,
    title: 'TypeScript高级类型系统详解',
    excerpt: '掌握TypeScript的高级特性，编写更安全、更优雅的类型定义和类型推导...',
    date: '2025-10-20',
    readTime: '11分钟',
    category: 'TypeScript',
    image: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800',
  },
  {
    id: 6,
    title: '云原生应用开发实战',
    excerpt: '基于Kubernetes的云原生应用开发，实现自动扩展和高可用性部署...',
    date: '2025-10-15',
    readTime: '13分钟',
    category: '云计算',
    image:
      'https://images.unsplash.com/photo-1672581437674-3186b17b405a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1080',
  },
];

const features = [
  {
    title: '技术深度',
    description: '深入浅出的技术解析，从原理到实践',
  },
  {
    title: '前沿趋势',
    description: '追踪最新技术动态，把握行业趋势',
  },
  {
    title: '实战经验',
    description: '真实项目经验分享，可直接应用',
  },
];

const StartPage: React.FC = () => (
  <IonPage className="start-page">
    <IonContent fullscreen className="start-page__content">
      <div className="start-surface">
        <Header />
        <Hero />

        <section className="start-section">
          <div className="start-container start-features">
            {features.map((feature) => (
              <article key={feature.title} className="start-feature-card">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="articles" className="start-section">
          <div className="start-container start-section__intro">
            <p>探索技术世界的精彩内容，持续更新中。</p>
          </div>
          <div className="start-container start-blog-grid">
            {blogPosts.map((post) => (
              <BlogCard key={post.id} {...post} />
            ))}
          </div>
        </section>

        <section id="about" className="start-section start-section--muted">
          <div className="start-container start-about">
            <h3>关于我</h3>
            <p>
              我是一名node全栈开发工程师，热衷于探索前端技术、云计算和人工智能领域。在这里分享我的技术见解、项目经验和学习心得。
            </p>
            <p>
              相信技术的力量能够改变世界，希望通过分享知识，与更多开发者一起成长，共同推动技术社区的发展。
            </p>
          </div>
        </section>
        <Footer />
      </div>
    </IonContent>
  </IonPage>
);

export default StartPage;

