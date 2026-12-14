import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { Official } from '@/types';
import { BusinessCard } from '@/components/cards/BusinessCard';
import { Shield } from 'lucide-react';
import { fetchBusinessCardBySlug } from '@/lib/supabase';

export function PublicCardPage() {
  const { id } = useParams<{ id: string }>();
  const [official, setOfficial] = useState<Official | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    fetchBusinessCardBySlug(id)
      .then(setOfficial)
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : 'Failed to load card'
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <p className="text-secondary">Loading business card...</p>
      </div>
    );
  }

  if (error || !official) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
        <Shield className="w-16 h-16 text-border mb-4" />
        <h1 className="text-2xl font-bold text-secondary mb-2">
          Card Not Found
        </h1>
        <p className="text-secondary">
          {error || 'The requested business card does not exist.'}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light">
      <div className="max-w-xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-serif font-bold text-secondary mb-3">
            {official.name}
          </h1>
          <p className="text-secondary text-lg">{official.title}</p>
        </div>

        <BusinessCard official={official} />
      </div>
    </div>
  );
}
