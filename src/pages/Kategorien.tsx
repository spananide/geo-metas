import { Link } from 'react-router';
import { PageHeader } from '../components/PageHeader.tsx';
import { categories, metasByCategory } from '../data/index.ts';

export default function Kategorien() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategorien"
        subtitle="Alle 18 Hinweis-Kategorien im Überblick."
      />

      <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {categories.map((cat) => {
          const count = metasByCategory.get(cat.id)?.length ?? 0;
          return (
            <li key={cat.id}>
              <Link
                to={`/kategorien/${cat.id}`}
                className="flex items-baseline justify-between gap-4 py-3.5 transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              >
                <div className="min-w-0">
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {cat.name}
                  </span>
                  <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                    {cat.description}
                  </p>
                </div>
                <span className="shrink-0 tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                  {count} {count === 1 ? 'Meta' : 'Metas'}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
