import React, { useEffect, useState, useRef, useCallback } from 'react';
import { RecipeCardData, RecipeDetailData } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Cover } from './components/Cover';
import { Catalog } from './components/Catalog';
import { RecipeDetail } from './components/RecipeDetail';
import { Icon } from './components/Icons';
import { apiUrl } from './config';

export const App: React.FC = () => {
  const [recipes, setRecipes] = useState<RecipeCardData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<string>('all');
  const [currentSlug, setCurrentSlug] = useState<string | null>(null);
  const [currentRecipe, setCurrentRecipe] = useState<RecipeDetailData | null>(null);
  const [recipeLoading, setRecipeLoading] = useState<boolean>(false);
  const [recipeNotFound, setRecipeNotFound] = useState<boolean>(false);

  // Per-recipe memory state
  const portionsMap = useRef<Record<string, number>>({});
  const checkedMap = useRef<Record<string, Set<number>>>({});
  const listYRef = useRef<number>(0);
  const lastSlugRef = useRef<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Fetch all recipes for catalog
  const loadRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/recipes'), {
        headers: { credentials: 'omit', Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`Ошибка сервера (${res.status})`);
      }
      const json = await res.json();
      setRecipes(json.data || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Не удалось загрузить рецепты'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState(null, '', import.meta.env.BASE_URL + window.location.hash);
    }
    loadRecipes();
  }, [loadRecipes]);

  // Fetch single recipe details
  const fetchRecipe = useCallback(async (slug: string) => {
    setRecipeLoading(true);
    setRecipeNotFound(false);
    try {
      const res = await fetch(apiUrl(`/api/recipes/${slug}`), {
        headers: { credentials: 'omit', Accept: 'application/json' },
      });
      if (res.status === 404) {
        setRecipeNotFound(true);
        setCurrentRecipe(null);
        document.title = 'Рецепт не найден — Готовим с ORCA';
        return;
      }
      if (!res.ok) {
        throw new Error(`Ошибка загрузки рецепта (${res.status})`);
      }
      const json = await res.json();
      const recipeData: RecipeDetailData = json.data;
      setCurrentRecipe(recipeData);
      document.title = `${recipeData.title} — Готовим с ORCA`;
    } catch {
      setRecipeNotFound(true);
      setCurrentRecipe(null);
      document.title = 'Рецепт не найден — Готовим с ORCA';
    } finally {
      setRecipeLoading(false);
    }
  }, []);

  // Handle route based on window.location.hash
  const handleRoute = useCallback(
    (mode: 'init' | 'auto' | 'restore' | 'link' = 'auto') => {
      const hash = window.location.hash.replace(/^#/, '');

      if (!hash || hash === 'recepty') {
        const wasInRecipe = currentSlug !== null;
        setCurrentSlug(null);
        setCurrentRecipe(null);
        setRecipeNotFound(false);
        document.title = 'Готовим с ORCA — книга рецептов';

        if (mode === 'restore' || (wasInRecipe && mode === 'auto' && hash === 'recepty')) {
          requestAnimationFrame(() => {
            if (lastSlugRef.current) {
              const activeCard = document.querySelector<HTMLElement>(
                `[data-card="${lastSlugRef.current}"]`
              );
              if (activeCard) {
                activeCard.focus({ preventScroll: true });
                window.scrollTo(0, listYRef.current);
                return;
              }
            }
            const catalogEl = document.getElementById('recepty');
            catalogEl?.scrollIntoView();
          });
        } else if (hash === 'recepty') {
          requestAnimationFrame(() => {
            const catalogTitle = document.getElementById('catalog-title');
            catalogTitle?.focus({ preventScroll: true });
            const catalogEl = document.getElementById('recepty');
            catalogEl?.scrollIntoView({ behavior: 'smooth' });
          });
        } else if (mode !== 'init') {
          window.scrollTo(0, 0);
        }
      } else {
        // Navigating into a recipe
        if (currentSlug === null) {
          listYRef.current = window.scrollY;
          lastSlugRef.current = hash;
        }
        setCurrentSlug(hash);
        fetchRecipe(hash);

        if (mode !== 'init' && mainRef.current) {
          mainRef.current.focus({ preventScroll: true });
        }
        window.scrollTo(0, 0);
      }
    },
    [currentSlug, fetchRecipe]
  );

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    const onPopState = () => {
      handleRoute(currentSlug ? 'restore' : 'auto');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [currentSlug, handleRoute]);

  // Initial route after recipes load
  useEffect(() => {
    if (!loading) {
      handleRoute('init');
    }
  }, [loading, handleRoute]);

  const selectRecipe = (card: RecipeCardData) => {
    listYRef.current = window.scrollY;
    lastSlugRef.current = card.slug;
    window.location.hash = card.slug;
    handleRoute('link');
  };

  const backToCatalog = () => {
    window.location.hash = 'recepty';
    handleRoute('restore');
  };

  const scrollToCatalog = () => {
    window.location.hash = 'recepty';
    const catalogEl = document.getElementById('recepty');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navigateHome = () => {
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleRoute('auto');
  };

  // Portions & Checkbox handling
  const currentPortions = currentSlug ? portionsMap.current[currentSlug] || 4 : 4;
  const setPortions = (p: number) => {
    if (currentSlug) {
      portionsMap.current[currentSlug] = p;
      // Force re-render
      setCurrentRecipe((prev) => (prev ? { ...prev } : null));
    }
  };

  const currentChecked = currentSlug
    ? checkedMap.current[currentSlug] || (checkedMap.current[currentSlug] = new Set())
    : new Set<number>();

  const toggleIngredient = (idx: number) => {
    if (currentSlug) {
      const set = checkedMap.current[currentSlug];
      if (set.has(idx)) {
        set.delete(idx);
      } else {
        set.add(idx);
      }
      // Force re-render
      setCurrentRecipe((prev) => (prev ? { ...prev } : null));
    }
  };

  // Recipe index calculation based on catalog order
  const currentRecipeIndex = recipes.findIndex((r) => r.slug === currentSlug);

  return (
    <>
      <Header
        onNavigateHome={navigateHome}
        onNavigateCatalog={scrollToCatalog}
      />

      <main id="main" className="wrap" tabIndex={-1} ref={mainRef}>
        {loading ? (
          <div className="py-24 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-pine border-t-transparent"></div>
            <p className="mt-4 text-muted font-bold text-sm">Загрузка рецептов...</p>
          </div>
        ) : error ? (
          <div className="py-24 text-center">
            <p className="text-rust font-bold text-lg mb-2">Не удалось загрузить книгу рецептов</p>
            <p className="text-muted text-sm mb-6">{error}</p>
            <button
              type="button"
              className="chip !bg-night !text-white hover:!bg-pine px-6 py-2"
              onClick={loadRecipes}
            >
              Повторить попытку
            </button>
          </div>
        ) : currentSlug ? (
          recipeLoading ? (
            <div className="py-24 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-pine border-t-transparent"></div>
              <p className="mt-4 text-muted font-bold text-sm">Загрузка рецепта...</p>
            </div>
          ) : recipeNotFound || !currentRecipe ? (
            <div className="py-20 text-center">
              <h2 className="text-3xl font-serif text-ink mb-3">Рецепт не найден</h2>
              <p className="text-muted text-sm mb-6">
                Возможно, рецепт был удалён или ссылка устарела.
              </p>
              <a
                href="#recepty"
                className="chip !bg-night !text-white hover:!bg-pine px-6 py-2 inline-flex"
                onClick={(e) => {
                  e.preventDefault();
                  backToCatalog();
                }}
              >
                <Icon name="back" /> Все рецепты
              </a>
            </div>
          ) : (
            <RecipeDetail
              recipe={currentRecipe}
              index={currentRecipeIndex >= 0 ? currentRecipeIndex : 0}
              totalCount={recipes.length}
              portions={currentPortions}
              checkedIngredients={currentChecked}
              onPortionChange={setPortions}
              onToggleIngredient={toggleIngredient}
              onBackToCatalog={backToCatalog}
            />
          )
        ) : (
          <>
            <Cover
              totalCount={recipes.length}
              onScrollToCatalog={scrollToCatalog}
            />
            <Catalog
              recipes={recipes}
              filter={filter}
              onFilterChange={setFilter}
              onSelectRecipe={selectRecipe}
            />
          </>
        )}
      </main>

      <Footer onScrollToCatalog={scrollToCatalog} />
    </>
  );
};

