import React from 'react';
import { Icon } from './Icons';
import { coverCountText } from '../utils';

interface CoverProps {
  totalCount: number;
  onScrollToCatalog: (e?: React.MouseEvent) => void;
}

export const Cover: React.FC<CoverProps> = ({ totalCount, onScrollToCatalog }) => {
  return (
    <section className="cover" aria-labelledby="cover-title">
      <div className="cover-copy">
        <p className="eyebrow">Книга рецептов</p>
        <h1 id="cover-title">
          Готовим <em>с ORCA</em>
        </h1>
        <p className="cover-desc">{coverCountText(totalCount)}</p>
        <a className="cover-cta" href="#recepty" onClick={onScrollToCatalog}>
          К рецептам <Icon name="down" />
        </a>
      </div>
      <div className="cover-visual">
        <img
          className="product-photo"
          src={`${import.meta.env.BASE_URL}assets/product.png`}
          width="500"
          height="868"
          alt="Чёрная овощерезка ORCA"
        />
        <p className="product-caption">Овощерезка 7 в 1</p>
      </div>
    </section>
  );
};

