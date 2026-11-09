import React from 'react';
import { RecipeCardData } from '../types';
import { RecipeCard } from './RecipeCard';
import { Icon } from './Icons';
import { dishCount } from '../utils';

interface CatalogProps {
  recipes: RecipeCardData[];
  filter: string;
  onFilterChange: (filter: string) => void;
  onSelectRecipe: (recipe: RecipeCardData) => void;
}

const filterGroups = [
  { key: 'all', label: 'Все', icon: 'grid' },
  { key: 'cubes', label: 'Кубики', icon: 'cube' },
  { key: 'slices', label: 'Ломтики', icon: 'slices' },
  { key: 'sticks', label: 'Соломка', icon: 'sticks' },
  { key: 'grater', label: 'Тёрка', icon: 'grater' },
];

export const Catalog: React.FC<CatalogProps> = ({
  recipes,
  filter,
  onFilterChange,
  onSelectRecipe,
}) => {
  const filtered = recipes.filter(
    (r) => filter === 'all' || r.cut_group === filter
  );

  return (
    <section className="catalog" id="recepty" aria-labelledby="catalog-title">
      <div className="section-top">
        <div>
          <p className="eyebrow">Рецепты по насадкам</p>
          <h2 id="catalog-title" tabIndex={-1}>
            Выберите блюдо
          </h2>
        </div>
        <span className="results" aria-live="polite">
          {dishCount(filtered.length)}
        </span>
      </div>

      <div className="filters" role="group" aria-label="Фильтр по насадке">
        {filterGroups.map((group) => (
          <button
            key={group.key}
            type="button"
            className="chip"
            data-filter={group.key}
            aria-pressed={filter === group.key}
            onClick={() => onFilterChange(group.key)}
          >
            <Icon name={group.icon} />
            {group.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-muted">
          <p>В этой категории пока нет рецептов.</p>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map((recipe, idx) => (
            <RecipeCard
              key={recipe.slug}
              recipe={recipe}
              index={idx}
              onSelect={onSelectRecipe}
            />
          ))}
        </div>
      )}
    </section>
  );
};

