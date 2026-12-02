import { Link } from 'react-router';
import { PageHeader } from '../components/PageHeader.tsx';

export default function NichtGefunden() {
  return (
    <div>
      <PageHeader title="Seite nicht gefunden" />
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Diese Adresse gibt es nicht.
      </p>
      <Link
        to="/"
        className="mt-4 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline dark:text-teal-400"
      >
        Zurück zur Startseite
      </Link>
    </div>
  );
}
