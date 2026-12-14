export type Official = {
  id: string;
  slug?: string;
  name: string;
  title: string;
  department: string;
  phone: string;
  email: string;
  address: string;
  linkedinUrl?: string;
  photoUrl: string;
  logoUrl?: string;
  qrCode: string;
  isActive: boolean;
};

export type CardFormData = Omit<Official, 'id'>;

export type AuthUser = {
  id: string;
  email: string;
  role: 'admin' | 'viewer';
};
