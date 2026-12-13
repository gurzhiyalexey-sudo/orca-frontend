import React from 'react';
import { RecipeCardData } from '../types';
import { Icon } from './Icons';
import { padZero } from '../utils';
import { assetUrl } from '../config';

interface RecipeCardProps {
  recipe: RecipeCardData;
  index: number;
  onSelect: (recipe: RecipeCardData) => void;
}

const groupIconMap: Record<string, string> = {
  cubes: 'cube',
  slices: 'slices',
  sticks: 'sticks',
  grater: 'grater',
  all: 'grid',
};

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, index, onSelect }) => {
  const iconName = groupIconMap[recipe.cut_group] || 'cube';

  return (
    <a
      className="recipe-card"
      href={`#${recipe.slug}`}
      data-card={recipe.slug}
      onClick={(e) => {
        if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          onSelect(recipe);
        }
      }}
    >
      <div className="card-photo">
        <img
          src={assetUrl(recipe.image_url)}
          width={619}
          height={619}
          alt=""
          loading={index > 3 ? 'lazy' : 'eager'}
        />
        <span className="card-no" aria-hidden="true">
          {padZero(index + 1)}
        </span>
      </div>
      <div className="card-content">
        <h3 className="card-title">{recipe.title}</h3>
        <p className="card-subline">
          <Icon name="clock" /> {recipe.time}
        </p>
        <div className="card-bottom">
          <span className="badge">
            <Icon name={iconName} />
            {recipe.short_cut}
          </span>
          <span className="card-arrow">
            <Icon name="arrow" />
          </span>
        </div>
      </div>
    </a>
  );
};

