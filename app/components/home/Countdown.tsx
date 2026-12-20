import { useEffect, useState } from 'react';

export function Countdown({ value }: {value?: string}) {
  const [now, setNow] = useState<number>();
  const raw = value?.trim() || '';
  const end = Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(raw) ? raw + '+03:00' : raw);
  useEffect(() => {
    if (!(end > Date.now())) return;
    setNow(Date.now());
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= end) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [end]);
  if (!now || !(end > now)) return null;
  const n = Math.ceil((end-now)/1000);
  return <time dir="ltr">{[Math.floor(n/3600), Math.floor(n/60)%60, n%60].map(x=>String(x).padStart(2,'0')).join(' : ')}</time>;
}
