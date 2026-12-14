import QRCode from 'react-qr-code';

interface QRCodeDisplayProps {
  data: string;
  size?: number;
}

export function QRCodeDisplay({
  data,
  size = 160,
}: QRCodeDisplayProps) {
  if (!data) {
    return (
      <p className="text-sm text-secondary">
        No QR code available.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="bg-white rounded-xl p-2 border border-border shadow-sm"
        style={{ width: size + 16, height: size + 16 }}
      >
        <QRCode
          value={data}
          size={size}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      <span className="text-xs text-secondary">
        Scan to open digital card
      </span>
    </div>
  );
}
