import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALL_CURRENCIES, FEATURED_CURRENCY_CODES, normalizeCurrency, type Currency } from '@/lib/currencies';
import { Input, Select } from '@/components/ui';

function optionLabel(c: Currency) {
  return `${c.symbol}  ${c.name} — ${c.code}`;
}

export function CurrencySelect({
  value,
  onChange,
  showHint = false,
}: {
  value: string;
  onChange: (code: string) => void;
  showHint?: boolean;
}) {
  const [query, setQuery] = useState('');
  const code = normalizeCurrency(value);

  const featured = useMemo(
    () => FEATURED_CURRENCY_CODES.map((c) => ALL_CURRENCIES.find((x) => x.code === c)).filter((x): x is Currency => !!x),
    [],
  );

  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return ALL_CURRENCIES.filter(
      (c) =>
        c.name.includes(q) ||
        c.en.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q),
    );
  }, [query]);

  const list = matched ?? ALL_CURRENCIES;
  const selectedInList = list.some((c) => c.code === code);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن عملة (الاسم، الرمز، الدولة)…"
          className="pr-9"
        />
      </div>
      <Select value={code} onChange={(e) => onChange(e.target.value)}>
        {!selectedInList && (
          <option value={code}>{optionLabel(ALL_CURRENCIES.find((c) => c.code === code) ?? ALL_CURRENCIES[0])}</option>
        )}
        {matched ? (
          <optgroup label={`نتائج البحث (${matched.length})`}>
            {matched.map((c) => (
              <option key={c.code} value={c.code}>{optionLabel(c)}</option>
            ))}
          </optgroup>
        ) : (
          <>
            <optgroup label="الأكثر استخداماً">
              {featured.map((c) => (
                <option key={c.code} value={c.code}>{optionLabel(c)}</option>
              ))}
            </optgroup>
            <optgroup label={`جميع عملات العالم (${ALL_CURRENCIES.length})`}>
              {ALL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{optionLabel(c)}</option>
              ))}
            </optgroup>
          </>
        )}
      </Select>
      {showHint && <p className="text-[11px] text-slate-400">الافتراضي: درهم مغربي (MAD) — تُعرض العملة في الوصل وكل الأسعار</p>}
    </div>
  );
}
