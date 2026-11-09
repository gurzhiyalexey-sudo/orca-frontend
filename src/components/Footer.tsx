import React from 'react';

interface FooterProps {
  onScrollToCatalog?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onScrollToCatalog }) => {
  return (
    <footer className="site-foot wrap">
      <span className="foot-brand">
        <img src={`${import.meta.env.BASE_URL}assets/logo.png`} alt="ORCA" />
      </span>
      <span>Книга рецептов для овощерезки ORCA</span>
      <a
        href="#recepty"
        onClick={(e) => {
          if (onScrollToCatalog) {
            e.preventDefault();
            onScrollToCatalog();
          }
        }}
      >
        К рецептам ↑
      </a>
    </footer>
  );
};

