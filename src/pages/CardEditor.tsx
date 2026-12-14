import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Official, CardFormData } from '@/types';
import {
  fetchBusinessCardById,
  createBusinessCard,
  updateBusinessCard,
  deleteBusinessCard,
  supabase,
} from '@/lib/supabase';
import {
  Mail,
  Phone,
  ImagePlus,
  Linkedin,
  Save,
  ArrowLeft,
  Trash2,
  Upload,
} from 'lucide-react';

const ANG_LOGO_URL =
  'https://sxmoqfjkxlkwixlvwtbf.supabase.co/storage/v1/object/public/ang-card-assets/logo-ang.png';

type EditorData = {
  firstName: string;
  lastName: string;
  slug: string;
  title: string;
  department: string;
  phone: string;
  email: string;
  linkedinUrl: string;
  photoUrl: string;
};

const initialData: EditorData = {
  firstName: '',
  lastName: '',
  slug: '',
  title: '',
  department: '',
  phone: '',
  email: '',
  linkedinUrl: '',
  photoUrl: '',
};

export function CardEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<EditorData>(initialData);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = Boolean(id);

  const updateField = (field: keyof EditorData, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    setLoading(true);

    fetchBusinessCardById(id)
      .then((official) => {
        if (!official || cancelled) return;

        const nameParts = official.name.trim().split(/\s+/);

        setFormData({
          firstName: nameParts.slice(0, -1).join(' '),
          lastName: nameParts.at(-1) || '',
          slug: official.slug || '',
          title: official.title || '',
          department: official.department || '',
          phone: official.phone || '',
          email: official.email || '',
          linkedinUrl: official.linkedinUrl || '',
          photoUrl: official.photoUrl || '',
        });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load card.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('The photo must not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    setUploadingPhoto(true);

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const filePath = `photos/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from('ang-card-assets')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('ang-card-assets')
        .getPublicUrl(filePath);

      updateField('photoUrl', data.publicUrl);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Photo upload failed.'
      );
    } finally {
      setUploadingPhoto(false);
      event.target.value = '';
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Please enter both first name and last name.');
      return;
    }

    if (!formData.slug.trim()) {
      setError('Please enter a unique card URL identifier (slug).');
      return;
    }

    if (uploadingPhoto) {
      setError('Please wait until the photo upload is complete.');
      return;
    }

    setSaving(true);

    try {
      const cardData: CardFormData = {
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        slug: formData.slug.trim().toLowerCase(),
        title: formData.title.trim(),
        department: formData.department.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: '',
        linkedinUrl: formData.linkedinUrl.trim(),
        photoUrl: formData.photoUrl,
        logoUrl: ANG_LOGO_URL,
        qrCode: '',
        isActive: true,
      };

      if (isEditMode && id) {
        await updateBusinessCard(id, cardData);
      } else {
        await createBusinessCard(cardData);
      }

      navigate('/admin/cards');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to save card.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    if (!window.confirm('Are you sure you want to delete this card?')) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await deleteBusinessCard(id);
      navigate('/admin/cards');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete card.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        Loading card information...
      </div>
    );
  }

  const inputClass =
    'input-field w-full';

  return (
    <div className="bg-light p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-2xl">

        <div className="mb-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/cards')}
            className="text-secondary hover:text-primary"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-secondary">
              {isEditMode ? 'Edit Card' : 'Create Card'}
            </h1>
            <p className="text-sm text-secondary">
              Manage an official ANG digital business card
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-error/20 bg-error/10 p-3 text-sm text-error">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8"
        >

          <div className="space-y-4">
            <h2 className="font-semibold text-secondary">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary">
                  First Name *
                </label>
                <input
                  className={inputClass}
                  value={formData.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  placeholder="First name"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-secondary">
                  Last Name *
                </label>
                <input
                  className={inputClass}
                  value={formData.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  placeholder="Last name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-secondary">
                Card URL Identifier (Slug) *
              </label>
              <input
                className={inputClass}
                value={formData.slug}
                onChange={(e) =>
                  updateField(
                    'slug',
                    e.target.value.toLowerCase().replace(/\s+/g, '-')
                  )
                }
                placeholder="dg"
                required
              />
              <p className="mt-1 text-xs text-secondary">
                Example: dg, conseil-scientifique, medical, dag, sic.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-semibold text-secondary">
              Professional Information
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium text-secondary">
                Title / Position *
              </label>
              <input
                className={inputClass}
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Director General"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-secondary">
                Department
              </label>
              <input
                className={inputClass}
                value={formData.department}
                onChange={(e) => updateField('department', e.target.value)}
                placeholder="General Management"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-secondary">
                Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                <input
                  type="tel"
                  className={`${inputClass} pl-10`}
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+213..."
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-secondary">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                <input
                  type="email"
                  className={`${inputClass} pl-10`}
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@ang.dz"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-secondary">
                LinkedIn Profile
              </label>
              <div className="relative">
                <Linkedin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                <input
                  type="url"
                  className={`${inputClass} pl-10`}
                  value={formData.linkedinUrl}
                  onChange={(e) =>
                    updateField('linkedinUrl', e.target.value)
                  }
                  placeholder="https://www.linkedin.com/in/..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-semibold text-secondary">
              Profile Photo
            </h2>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border p-5 text-sm text-secondary hover:border-primary hover:text-primary">
              <Upload className="h-5 w-5" />
              {uploadingPhoto ? 'Uploading photo...' : 'Upload Profile Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
              />
            </label>

            <p className="text-xs text-secondary">
              JPG, PNG or WEBP. Maximum size: 5 MB.
            </p>

            {formData.photoUrl && (
              <div className="flex items-center gap-4 rounded-xl border border-border p-3">
                <img
                  src={formData.photoUrl}
                  alt="Profile preview"
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() => updateField('photoUrl', '')}
                  className="text-sm text-error hover:underline"
                >
                  Remove photo
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-light p-4">
            <div className="flex items-center gap-3">
              <ImagePlus className="h-5 w-5 text-primary" />
              <span className="font-medium text-secondary">
                Official ANG Logo
              </span>
            </div>

            <img
              src={ANG_LOGO_URL}
              alt="ANG Logo"
              className="h-16 w-auto object-contain"
            />

            <p className="text-xs text-secondary">
              The same institutional logo is automatically assigned to every card.
            </p>
          </div>

          <div className="flex flex-col justify-end gap-3 border-t border-border pt-6 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate('/admin/cards')}
              className="btn-outline"
            >
              Cancel
            </button>

            {isEditMode && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl border border-error/20 px-4 py-3 text-error hover:bg-error/10 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete Card
              </button>
            )}

            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="btn-primary flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving
                ? 'Saving...'
                : isEditMode
                  ? 'Save Changes'
                  : 'Create Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
