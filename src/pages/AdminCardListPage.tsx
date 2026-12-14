import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Edit, ShieldAlert, Clock, Activity } from 'lucide-react';
import type { Official } from '@/types';
import {
  fetchAllBusinessCards,
  deleteBusinessCard,
  toggleBusinessCardStatus,
} from '@/lib/supabase';

export function AdminCardListPage() {
  const [cards, setCards] = useState<Official[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllBusinessCards()
      .then(setCards)
      .catch((err) => {
        setError(err.message || 'Failed to load cards');
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this card?')) return;
    try {
      await deleteBusinessCard(id);
      setCards((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete card');
      console.error(err);
    }
  };

  const handleToggle = async (card: Official) => {
    try {
      const updated = await toggleBusinessCardStatus(card.id, !card.isActive);
      setCards((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
    } catch (err) {
      setError(err.message || 'Failed to update card status');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-6">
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
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
        <ShieldAlert className="w-16 h-16 text-error mb-4" />
        <h1 className="text-2xl font-bold text-secondary mb-2">Error</h1>
        <p className="text-secondary">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-secondary mb-2">Manage Cards</h1>
            <p className="text-secondary">Create, edit, and manage official business cards</p>
          </div>
          <button
            onClick={() => navigate('/admin/cards/create')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Card
          </button>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-error/10 border border-error/20 text-error text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-border text-secondary">
                  <th className="px-6 py-4 text-sm font-semibold">Name</th>
                  <th className="px-6 py-4 text-sm font-semibold">Title</th>
                  <th className="px-6 py-4 text-sm font-semibold">Department</th>
                  <th className="px-6 py-4 text-sm font-semibold">Email</th>
                  <th className="px-6 py-4 text-sm font-semibold">Status</th>
                  <th className="px-6 py-4 text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cards.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-secondary">
                      No cards found. Create your first card.
                    </td>
                  </tr>
                ) : (
                  cards.map((card) => (
                    <tr key={card.id} className="hover:bg-light/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-medium text-secondary">{card.name || '[Name]'}</div>
                      </td>
                      <td className="px-6 py-4 text-secondary">
                        {card.title || '[Title]'}
                      </td>
                      <td className="px-6 py-4 text-secondary text-sm">
                        {card.department || '[Department]'}
                      </td>
                      <td className="px-6 py-4 text-secondary text-sm">
                        {card.email || '[Email]'}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggle(card)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            card.isActive
                              ? 'bg-success/10 text-success'
                              : 'bg-warning/10 text-warning'
                          }`}
                        >
                          {card.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => navigate(`/admin/cards/${card.id}/edit`)}
                            className="p-2 text-secondary hover:text-primary transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(card.id)}
                            className="p-2 text-secondary hover:text-error transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-border">
            <p className="text-xs text-secondary">
              {cards.length} card{cards.length !== 1 ? 's' : ''} total
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
