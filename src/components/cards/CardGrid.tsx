import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Official } from '@/types';
import { AGENCY } from '@/constants/officials';
import { CreditCard, Shield, Phone, Mail } from 'lucide-react';
import { fetchBusinessCards } from '@/lib/supabase';

export function CardGrid() {
  const [officials, setOfficials] = useState<Official[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBusinessCards()
      .then(setOfficials)
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : 'Failed to load cards'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-16 px-4 text-center">
        <p className="text-secondary">Loading officials...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 px-4 text-center text-error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-serif font-bold text-secondary mb-3">
          Our Officials
        </h2>
        <p className="text-secondary text-lg">
          Digital business cards for ANG leadership
        </p>
      </div>

      {officials.length === 0 ? (
        <p className="text-center text-secondary py-12">
          No business cards are currently available.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {officials.map((official) => (
            <Link
              key={official.id}
              to={`/cards/${official.slug || official.id}`}
              className="group card-elevated hover:-translate-y-2"
            >
              <div className="h-48 bg-border flex items-center justify-center relative overflow-hidden">
                {official.photoUrl ? (
                  <img
                    src={official.photoUrl}
                    alt={official.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-secondary">
                    <CreditCard className="w-16 h-16 opacity-50" />
                  </div>
                )}

                <div className="absolute top-4 right-4 bg-primary text-white p-2 rounded-lg shadow-soft">
                  <Shield className="w-5 h-5" />
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-bold text-secondary mb-1">
                  {official.name || '[Name]'}
                </h3>

                <p className="text-sm text-primary font-medium mb-3">
                  {official.title || '[Title]'}
                </p>

                {official.department && (
                  <p className="text-xs text-secondary mb-3">
                    {official.department}
                  </p>
                )}

                {official.phone && (
                  <div className="flex items-center gap-3 text-xs text-secondary mb-2">
                    <Phone className="w-3 h-3" />
                    <span>{official.phone}</span>
                  </div>
                )}

                {official.email && (
                  <div className="flex items-center gap-3 text-xs text-secondary">
                    <Mail className="w-3 h-3" />
                    <span>{official.email}</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-12 pt-8 border-t border-border text-center">
        <p className="text-secondary text-sm">
          {AGENCY.fullName} &bull; Institutional Digital Directory
        </p>
      </div>
    </section>
  );
}
