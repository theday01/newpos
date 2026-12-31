import { createPortal } from 'react-dom';
import type { CartItem } from '@/lib/types';
import type { Settings } from '@/lib/settings';
import { currencySymbol } from '@/lib/currencies';
import { money } from '@/lib/utils';

export interface ReceiptData {
  no: number;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  method: string;
  customerName: string;
  cashier: string;
}

const paperWidth: Record<Settings['paper_size'], string> = {
  '58mm': '58mm',
  '80mm': '80mm',
  A4: '100mm',
};

/** Decorative barcode bars derived from the receipt number (no external dependency). */
function Barcode({ value }: { value: number }) {
  const digits = String(value).padStart(6, '0');
  const bars = [...digits].flatMap((d) => {
    const n = Number(d);
    return [1 + (n % 3), 1 + ((n + 1) % 2), 1 + ((n + 2) % 3)];
  });
  let x = 0;
  const rects = bars.map((w, i) => {
    const rect = i % 2 === 0 ? `<rect x="${x}" y="0" width="${w}" height="26" fill="currentColor"/>` : '';
    x += w;
    return rect;
  }).join('');
  return (
    <div className="receipt-barcode" aria-label={`باركود الوصل ${value}`}>
      <svg viewBox={`0 0 ${x} 26`} preserveAspectRatio="none" width="100%" height="26">
        {rects}
      </svg>
      <span dir="ltr">{String(value).padStart(6, '0')}</span>
    </div>
  );
}

export function ReceiptView({ receipt, settings }: { receipt: ReceiptData; settings: Settings }) {
  const sym = currencySymbol(settings.currency);
  const show = (key: keyof Settings) => settings[key] !== false && settings[key] !== null;

  return (
    <div
      className="receipt-sheet"
      style={{ width: paperWidth[settings.paper_size] ?? '80mm' }}
      dir="rtl"
    >
      {/* Store header */}
      <div className="receipt-header">
        {settings.logo_url && (
          <img src={settings.logo_url} alt={settings.shop_name} className="receipt-logo" />
        )}
        <p className="receipt-shop">{settings.shop_name}</p>
        {settings.address && show('show_address') && <p className="receipt-sub">{settings.address}</p>}
        {settings.phone && show('show_phone') && <p className="receipt-sub" dir="ltr">{settings.phone}</p>}
        {settings.tax_number && show('show_tax_number') && (
          <p className="receipt-sub">الرقم الضريبي / السجل: {settings.tax_number}</p>
        )}
      </div>

      <div className="receipt-rule double" />
      <p className="receipt-title">{settings.receipt_title || 'وصل بيع'}</p>
      <div className="receipt-rule" />

      {/* Meta */}
      <div className="receipt-meta">
        <div className="receipt-row">
          <span>وصل بيع رقم</span>
          <strong dir="ltr">#{receipt.no}</strong>
        </div>
        {settings.show_date && (
          <div className="receipt-row">
            <span>التاريخ</span>
            <span>{receipt.date}</span>
          </div>
        )}
        {settings.show_customer && (
          <div className="receipt-row">
            <span>العميل</span>
            <span className="truncate">{receipt.customerName}</span>
          </div>
        )}
        {settings.show_cashier && (
          <div className="receipt-row">
            <span>الكاشير</span>
            <span className="truncate">{receipt.cashier}</span>
          </div>
        )}
      </div>

      <div className="receipt-rule" />

      {/* Line items */}
      <div className="receipt-items">
        <div className="receipt-items-head">
          <span>الصنف</span>
          <span>المجموع</span>
        </div>
        {receipt.items.map((it) => (
          <div key={it.product_id} className="receipt-item">
            <div className="receipt-item-top">
              <span className="receipt-item-name">{it.name}</span>
              <span className="receipt-item-total" dir="ltr">{money(it.qty * it.unit_price)} {sym}</span>
            </div>
            <div className="receipt-item-qty" dir="ltr">
              {it.qty} × {money(it.unit_price)} {sym}
            </div>
          </div>
        ))}
      </div>

      <div className="receipt-rule" />

      {/* Totals */}
      <div className="receipt-totals">
        <div className="receipt-row">
          <span>المجموع</span>
          <span dir="ltr">{money(receipt.subtotal)} {sym}</span>
        </div>
        {receipt.discount > 0 && (
          <div className="receipt-row">
            <span>الخصم</span>
            <span dir="ltr">-{money(receipt.discount)} {sym}</span>
          </div>
        )}
        <div className="receipt-grand">
          <span>الإجمالي</span>
          <span dir="ltr">{money(receipt.total)} {sym}</span>
        </div>
        {settings.show_payment_method && (
          <div className="receipt-row receipt-method">
            <span>طريقة الدفع</span>
            <strong>{receipt.method}</strong>
          </div>
        )}
      </div>

      {settings.show_barcode && <Barcode value={receipt.no} />}

      {settings.receipt_footer && settings.show_footer && (
        <p className="receipt-footer">{settings.receipt_footer}</p>
      )}
    </div>
  );
}

/** Renders an isolated copy of the receipt outside #root so print shows ONLY the receipt. */
export function ReceiptPrintPortal({ receipt, settings }: { receipt: ReceiptData | null; settings: Settings }) {
  if (!receipt || typeof document === 'undefined') return null;
  const target = document.getElementById('print-root');
  if (!target) return null;
  return createPortal(<ReceiptView receipt={receipt} settings={settings} />, target);
}
