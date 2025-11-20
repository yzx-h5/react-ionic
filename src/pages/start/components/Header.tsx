import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="start-header">
      <div className="start-container start-header__inner">
        <div className="start-header__brand">
          <img
            src={'/public/favicon.png'}
            alt="TechBlog logo"
            width={40}
            height={30}
            aria-hidden="true"
          />
          <span className="start-header__brand-text">TechBlog</span>
        </div>

        <nav className="start-header__nav" aria-label="Primary"></nav>

        <div className="start-header__actions">
          <Link to="/login" className="start-btn start-btn--ghost start-header__login">
            登录
          </Link>
          <button
            className="start-header__menu-btn"
            aria-label="打开导航菜单"
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav className="start-header__mobile-nav" aria-label="Mobile Primary">
          <Link to="/login" className="start-btn start-btn--ghost" onClick={closeMenu}>
            登录
          </Link>
        </nav>
      )}
    </header>
  );
}

