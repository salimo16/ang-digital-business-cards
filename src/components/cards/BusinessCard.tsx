import type { Official } from '@/types';
import { Phone, Mail, Linkedin, Download } from 'lucide-react';
import { QRCodeDisplay } from '@/components/qr/QRCodeDisplay';

interface BusinessCardProps {
  official: Official;
}

function escapeVCard(value: string = '') {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function BusinessCard({ official }: BusinessCardProps) {
  const cardUrl = `${window.location.origin}/cards/${official.slug}`;

  const downloadContact = () => {
    const nameParts = official.name.trim().split(/\s+/);
    const lastName = nameParts.pop() || '';
    const firstName = nameParts.join(' ');

    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`,
      `FN:${escapeVCard(official.name)}`,
      'ORG:Algerian National Organ Transplant Agency (ANG)',
      `TITLE:${escapeVCard(official.title)}`,
      official.phone ? `TEL;TYPE=WORK,VOICE:${escapeVCard(official.phone)}` : '',
      official.email ? `EMAIL;TYPE=WORK:${escapeVCard(official.email)}` : '',
      official.linkedinUrl ? `URL:${escapeVCard(official.linkedinUrl)}` : '',
      'END:VCARD',
    ].filter(Boolean).join('\r\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${official.slug || 'ang-contact'}.vcf`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <article className="bg-white rounded-3xl shadow-soft-lg overflow-hidden border border-border max-w-md mx-auto">
      <div className="bg-secondary p-6 text-center">
        {official.logoUrl && (
          <img
            src={official.logoUrl}
            alt="ANG Logo"
            className="h-16 w-auto max-w-full object-contain mx-auto mb-5"
          />
        )}

        {official.photoUrl && (
          <img
            src={official.photoUrl}
            alt={official.name}
            className="w-32 h-32 rounded-full object-cover border-4 border-white/30 mx-auto mb-5"
          />
        )}

        <h1 className="text-2xl font-bold text-white mb-2">
          {official.name}
        </h1>

        <p className="text-white/90 font-medium">
          {official.title}
        </p>

        {official.department && (
          <p className="text-white/70 text-sm mt-2">
            {official.department}
          </p>
        )}

        <p className="text-white/70 text-xs mt-5 uppercase tracking-wider">
          Algerian National Organ Transplant Agency
        </p>
      </div>

      <div className="p-6 space-y-4">
        {official.phone && (
          <a
            href={`tel:${official.phone}`}
            className="flex items-center gap-3 p-4 bg-light rounded-xl text-secondary hover:text-primary transition-colors"
          >
            <Phone className="w-5 h-5 text-primary" />
            <span>{official.phone}</span>
          </a>
        )}

        {official.email && (
          <a
            href={`mailto:${official.email}`}
            className="flex items-center gap-3 p-4 bg-light rounded-xl text-secondary hover:text-primary transition-colors"
          >
            <Mail className="w-5 h-5 text-primary" />
            <span className="break-all">{official.email}</span>
          </a>
        )}

        {official.linkedinUrl && (
          <a
            href={official.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 p-4 bg-light rounded-xl text-secondary hover:text-primary transition-colors"
          >
            <Linkedin className="w-5 h-5 text-primary" />
            <span>LinkedIn Profile</span>
          </a>
        )}

        <button
          type="button"
          onClick={downloadContact}
          className="w-full flex items-center justify-center gap-2 btn-primary"
        >
          <Download className="w-5 h-5" />
          Save Contact
        </button>

        <div className="pt-6 mt-6 border-t border-border text-center">
          <h2 className="text-sm font-semibold text-secondary mb-4">
            Scan to open this digital business card
          </h2>

          <QRCodeDisplay data={cardUrl} size={140} />
        </div>
      </div>
    </article>
  );
}
