// src/pages/MangaDetailPage.tsx
import { useParams } from 'react-router-dom';

export default function MangaDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <h1 className="font-serif text-3xl">Detail · {id}</h1>
      <p className="mt-2 text-text-secondary">Detail placeholder.</p>
    </div>
  );
}
