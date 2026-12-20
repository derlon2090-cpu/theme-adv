import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { defaults } from '../../lib/layen';

type Options = Record<string, unknown>;
export function layoutClasses(settings?: object) {
  const values = settings as Options | undefined;
  return ['layen', ...Object.entries(defaults).filter(([id, fallback]) =>
    [true, 'true', 1, '1'].includes((values?.[id] ?? fallback) as boolean)
  ).map(([id]) => id.replace('_', '-'))].join(' ');
}
export function useOptions(): Options {
  const { theme } = useTwilight();
  return (theme?.settings ?? {}) as Options;
}
export function Message({ name }: { name: 'ly_note' | 'ly_cart' }) {
  const value = useOptions()[name];
  return typeof value === 'string' && value ? <p className="ly-note">{value}</p> : null;
}

type Tabs = { active: string; register: (name: string) => () => void };
export const TabContext = createContext<Tabs>({ active: '', register: () => () => {} });
export function PageGroups({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [group, select] = useState('');
  const [names, setNames] = useState<string[]>([]);
  const register = useCallback((name: string) => {
    setNames(list => [...list, name]);
    return () => setNames(list => {
      const i = list.indexOf(name);
      return list.filter((_, index) => index !== i);
    });
  }, []);
  const active = names.includes(group) ? group : '';
  const tabs = useMemo(() => ({ active, register }), [active, register]);
  return <TabContext.Provider value={tabs}>
    {names.length > 0 && <div className="ly-tabs">
      {['', ...new Set(names)].map(name => <button key={name} type="button"
        aria-pressed={name === active} onClick={() => select(name)}>{name || t('layen.all')}</button>)}
    </div>}
    {children}
  </TabContext.Provider>;
}

export function StoreTools() {
  const config = useOptions();
  const { t } = useTranslation();
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(false);
  const back = config.ly_back ?? true;
  const bar = !!config.ly_scroll;
  const phone = String(config.ly_phone ?? '').trim().replace(/^\+/, '');
  const text = String(config.ly_notice ?? '');
  const target = String(config.ly_target ?? '');
  useEffect(() => {
    if (!back && !bar) return;
    const update = () => {
      if (back) setShow(window.scrollY > 450);
      if (bar) setProgress(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [back, bar]);
  return <>
    {text && <div className="ly-notice">{target && /^(https?:\/\/|\/|#)/i.test(target)
      ? <Link to={target}>{text}</Link> : text}</div>}
    {bar && <progress id="ly-progress" max={1} value={progress} aria-label={t('layen.progress')} />}
    <div className="ly-tools">
      {/^[1-9]\d{6,14}$/.test(phone) && <a aria-label="WhatsApp"
        href={'https://wa.me/' + phone + '?text=' + encodeURIComponent(String(config.ly_message ?? ''))}>
        <i className="sicon-whatsapp" /></a>}
      {show && <button type="button" onClick={() => window.scrollTo({ top: 0 })} aria-label={t('layen.back')}>↑</button>}
    </div>
  </>;
}
