import React from 'react';
import { RecipeDetailData } from '../types';
import { Icon } from './Icons';
import { padZero, scaleQty, scaledStep } from '../utils';
import { assetUrl } from '../config';

interface RecipeDetailProps {
  recipe: RecipeDetailData;
  index: number;
  totalCount: number;
  portions: number;
  checkedIngredients: Set<number>;
  onPortionChange: (portions: number) => void;
  onToggleIngredient: (index: number) => void;
  onBackToCatalog: () => void;
}

const groupIconMap: Record<string, string> = {
  cubes: 'cube',
  slices: 'slices',
  sticks: 'sticks',
  grater: 'grater',
  all: 'grid',
};

export const RecipeDetail: React.FC<RecipeDetailProps> = ({
  recipe,
  index,
  totalCount,
  portions,
  checkedIngredients,
  onPortionChange,
  onToggleIngredient,
  onBackToCatalog,
}) => {
  const iconName = groupIconMap[recipe.cut_group] || 'cube';

  const backLink = (
    <a
      className="back"
      href="#recepty"
      data-return="true"
      onClick={(e) => {
        e.preventDefault();
        onBackToCatalog();
      }}
    >
      <Icon name="back" /> Все рецепты
    </a>
  );

  return (
    <>
      <div className="backline">
        {backLink}
        <span className="recipe-index">
          РЕЦЕПТ {padZero(index + 1)} / {padZero(totalCount)}
        </span>
      </div>

      <article aria-labelledby="recipe-title">
        <div className="recipe-hero">
          <div className="recipe-intro">
            <p className="eyebrow detail-eyebrow">{recipe.category}</p>
            <h1 className="recipe-title" id="recipe-title">
              {recipe.slug === 'olivier' ? (
                <>
                  Оливье{' '}
                  <span className="title-option">с колбасой / курицей</span>
                </>
              ) : (
                recipe.title
              )}
            </h1>
            <p className="recipe-description">{recipe.intro}</p>
            <div className="recipe-meta">
              <span className="badge">
                <Icon name={iconName} />
                {recipe.cut}
              </span>
              <span className="badge time-badge">
                <Icon name="clock" />
                {recipe.time}
              </span>
            </div>
          </div>
          <div className="recipe-photo">
            <img src={assetUrl(recipe.image_url)} alt={recipe.title} />
          </div>
        </div>

        <div className="recipe-body">
          <section className="panel" aria-labelledby="ingredients-title">
            <div className="panel-head">
              <Icon name="list" />
              <h2 id="ingredients-title">Ингредиенты</h2>
            </div>

            <div className="portion">
              <span className="portion-label" id="portion-label">
                Порции
              </span>
              <div
                className="portion-group"
                role="group"
                aria-labelledby="portion-label"
              >
                {[2, 4, 6, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="portion-option"
                    data-portion={n}
                    aria-label={`${n} ${n <= 4 ? 'порции' : 'порций'}`}
                    aria-pressed={portions === n}
                    onClick={() => onPortionChange(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <ul className="ingredients-list">
              {recipe.ingredients.map((ing, i) => {
                const isChecked = checkedIngredients.has(i);
                return (
                  <li key={i}>
                    <label className="ingredient-row">
                      <input
                        type="checkbox"
                        data-ingredient={i}
                        checked={isChecked}
                        onChange={() => onToggleIngredient(i)}
                      />
                      <span className="ingredient-name">{ing.name}</span>
                      <span className="ingredient-qty">
                        {scaleQty(ing.quantity, portions)}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            {recipe.footnote && <p className="footnote">{recipe.footnote}</p>}
          </section>

          <section className="panel" aria-labelledby="steps-title">
            <div className="panel-head">
              <Icon name="steps" />
              <h2 id="steps-title">Приготовление</h2>
            </div>

            <ol className="steps-list">
              {recipe.steps.map((step, i) => (
                <li key={i} className="step-row">
                  <span className="step-num" aria-hidden="true">
                    {padZero(i + 1)}
                  </span>
                  <div className="step-copy">
                    <h3>{step.title}</h3>
                    <p>{scaledStep(step, portions)}</p>
                  </div>
                </li>
              ))}
            </ol>

            {recipe.tip_title && recipe.tip && (
              <aside className="tip">
                <p className="eyebrow">Совет ORCA</p>
                <h3>{recipe.tip_title}</h3>
                <p>{recipe.tip}</p>
              </aside>
            )}
          </section>
        </div>

        <div className="recipe-end">{backLink}</div>
      </article>
    </>
  );
};

