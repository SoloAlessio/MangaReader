// src/pages/NotFoundPage.tsx
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-items-center px-6">
      <div className="text-center max-w-md">
        <div className="font-jp text-[140px] leading-none text-vermilion mb-4">無</div>
        <h1 className="font-serif text-3xl font-semibold mb-2">Pagina non trovata</h1>
        <p className="text-text-secondary mb-6">La pagina che cerchi non esiste, o non è disponibile in italiano.</p>
        <Link to="/">
          <Button variant="primary" leftIcon={Home}>Torna alla home</Button>
        </Link>
      </div>
    </div>
  );
}
