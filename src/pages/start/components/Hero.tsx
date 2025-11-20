import { ArrowDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export function Hero() {
  return (
    <section id="home" className="start-hero">
      <div className="start-hero__background" aria-hidden="true">
        <span className="start-hero__glow start-hero__glow--left" />
        <span className="start-hero__glow start-hero__glow--right" />
        <span className="start-hero__grid" />
      </div>

      <div className="start-container start-hero__content">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="start-hero__badge">欢迎来到我的技术博客</span>
          <h1>探索科技前沿</h1>
          <p>分享关于 Web 开发、人工智能、云计算等领域的技术见解与实践经验。</p>

          <div className="start-hero__actions">
            <a href="#articles" className="start-btn start-btn--primary">
              技术栈
            </a>
            <a href="#about" className="start-btn start-btn--outline">
              关于我
            </a>
            <Link to="/login" className="start-btn start-btn--ghost">
              立即登录
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="start-hero__indicator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 12, 0] }}
          transition={{
            opacity: { delay: 0.6, duration: 0.6 },
            y: { repeat: Infinity, duration: 2.4 },
          }}
        >
          <ArrowDown size={20} />
        </motion.div>
      </div>
    </section>
  );
}

