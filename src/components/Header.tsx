import React from 'react';
import { Icon } from './Icons';

interface HeaderProps {
  onNavigateHome?: () => void;
  onNavigateCatalog?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigateHome, onNavigateCatalog }) => {
  return (
    <>
      <a className="skip" href="#recepty">
        К содержанию
      </a>
      <header className="masthead wrap">
        <a
          href={import.meta.env.BASE_URL}
          className="brand"
          aria-label="ORCA — главная"
          onClick={(e) => {
            if (onNavigateHome) {
              e.preventDefault();
              onNavigateHome();
            }
          }}
        >
          <img src={`${import.meta.env.BASE_URL}assets/logo.png`} alt="ORCA" width="632" height="118" />
        </a>
        <span className="mast-label">Книга рецептов</span>
        <a
          href="#recepty"
          className="mast-link"
          onClick={(e) => {
            if (onNavigateCatalog) {
              e.preventDefault();
              onNavigateCatalog();
            }
          }}
        >
          Рецепты <Icon name="arrow" />
        </a>
      </header>
    </>
  );
};

