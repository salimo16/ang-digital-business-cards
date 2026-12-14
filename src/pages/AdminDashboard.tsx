import { useState, useEffect } from 'react';
import { CreditCard, Users, Monitor, Activity } from 'lucide-react';
import type { Official } from '@/types';
import { fetchAllBusinessCards } from '@/lib/supabase';
import { BusinessCard } from '@/components/cards/BusinessCard';

function StatCard({ title, value, icon: Icon }: { title: string; value: string | number; Icon: any }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-secondary">{title}</p>
          <p className="text-2xl font-bold text-secondary">{value}</p>
        </div>
        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const [cards, setCards] = useState<Official[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAllBusinessCards()
      .then(setCards)
      .catch((err) => {
        setError(err.message || 'Failed to load cards');
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeCards = cards.filter((o) => o.isActive).length;

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-secondary mb-2">Dashboard</h1>
          <p className="text-secondary">Manage ANG digital business cards and official profiles</p>
        </div>
        <div className="animate-pulse flex flex-col items-center justify-center min-h-[300px]">
          <Activity className="w-16 h-16 text-primary mb-4" />
          <div className="w-1/3 h-32 bg-border rounded-full mb-4" />
          <div className="w-full h-4 bg-border rounded mb-2" />
          <div className="w-3/4 h-4 bg-border rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-secondary mb-2">Dashboard</h1>
          <p className="text-secondary">Manage ANG digital business cards and official profiles</p>
        </div>
        <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-error text-sm">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-secondary mb-2">Dashboard</h1>
        <p className="text-secondary">Manage ANG digital business cards and official profiles</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Officials" value={cards.length} icon={Users} />
        <StatCard title="Active Cards" value={activeCards} icon={Monitor} />
        <StatCard title="QR Codes Generated" value={cards.length} icon={CreditCard} />
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-bold text-secondary">Official Cards</h2>
        </div>
        <div className="divide-y divide-border">
          {cards.map((official) => (
            <div key={official.id} className="p-6 flex items-center justify-between hover:bg-light/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-border rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="font-medium text-secondary">{official.name || '[Name]'}</p>
                  <p className="text-xs text-secondary">{official.title || '[Title]'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  official.isActive ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                }`}>
                  {official.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
