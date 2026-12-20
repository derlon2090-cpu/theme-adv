import { Countdown } from './Countdown';
import { useContext, useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { blockLinkUrl } from '../../lib/blockLink';
import { TabContext } from '../layout/Layen';
import { FixedProducts } from './FixedProducts';
import { ProductsSlider } from './ProductsSlider';

type Entry = {
  title?: string; name?: string; photo?: string; movie?: string; copy?: string; url?: string;
  url__type?: string; cta?: string; count?: string; symbol?: string; answer?: string;
  question?: string; place?: string; hours?: string; x?: string; y?: string;
};
type Data = Entry & {
  entries?: Entry[]; ends?: string; first?: boolean; before?: string; after?: string;
  best?: boolean; offers?: boolean; grid?: boolean; products?: unknown; categories?: unknown;
  code?: string; [key: string]: unknown;
};
function url(row: Entry) {
  const path = blockLinkUrl(row);
  return path && /^(https?:\/\/|\/|#|tel:|mailto:)/i.test(path) ? path : '#';
}
export function decorate<D extends Record<string, unknown>>(Block: ComponentType<{data:D}>) {
  return function StyledBlock({ data }: {data:D}) {
    const { active, register } = useContext(TabContext);
    const tab = typeof data.tab === 'string' ? data.tab.trim() : '';
    useEffect(() => tab ? register(tab) : undefined, [register, tab]);
    const classes = ['ly-block', data.tint && 'ly-tint', data.shine && 'ly-shine',
      data.reveal && 'ly-visible', data.rail && 'ly-scroll', data.center && 'ly-center',
      data.mobile_only && !data.desktop_only && 'ly-mobile',
      data.desktop_only && !data.mobile_only && 'ly-desktop',
      data.arabic && !data.english && 'ly-ar', data.english && !data.arabic && 'ly-en'];
    return <div className={classes.filter(Boolean).join(' ')} hidden={!!(active && tab && active !== tab)}>
      <Block data={data} />
    </div>;
  };
}

function Button({ row }: {row:Entry}) {
  return row.cta && url(row) !== '#' ? <Link className="ly-cta" to={url(row)}>{row.cta}</Link> : null;
}
function Media({ row }: {row:Entry}) {
  return row.movie?.startsWith('https://') ?
    <video controls playsInline preload="none" poster={row.photo} src={row.movie} /> :
    row.photo ? <img loading="lazy" src={row.photo} alt={row.title || ''} /> : null;
}
function Dialog({ row, code }: {row:Entry; code?:string}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();
  useEffect(() => {
    if (!code) return;
    const open = () => {
      if (location.hash === '#layen-' + encodeURIComponent(code)) ref.current?.showModal();
    };
    open();
    window.addEventListener('hashchange',open);
    return () => window.removeEventListener('hashchange',open);
  },[code]);
  return <>
    {!code && <button type="button" data-story="" onClick={()=>ref.current?.showModal()}>
      <img loading="lazy" src={row.photo} alt="" />{row.title}
    </button>}
    <dialog ref={ref} className="ly-dialog" id={code ? 'layen-'+code : undefined} onClose={()=>{
      ref.current?.querySelector('video')?.pause();
      if (code && location.hash === '#layen-'+encodeURIComponent(code))
        history.replaceState(history.state,'',location.pathname+location.search);
    }}>
      <button type="button" className="ly-close" aria-label={t('layen.close')} onClick={()=>ref.current?.close()}>×</button>
      <Media row={row} /><h2>{row.title}</h2><p>{row.copy}</p><Button row={row}/>
    </dialog>
  </>;
}
function Comparison({data}:{data:Data}) {
  const [cut,setCut]=useState(50);
  const {t}=useTranslation();
  return <><div className="ly-compare" style={{'--cut':cut+'%'} as CSSProperties}>
    <img loading="lazy" src={data.before} alt={t('layen.before')}/>
    <img loading="lazy" src={data.after} alt={t('layen.after')}/>
    <input type="range" value={cut} dir="ltr" aria-label={t('layen.compare')} onChange={e=>setCut(e.target.valueAsNumber)}/>
  </div><p>{data.copy}</p></>;
}
function percent(x?:string){return Math.min(100,Math.max(0,Number(x)||0))+'%'}
function Look({data}:{data:Data}) {
  return <><div className="ly-look">
    <img loading="lazy" src={data.photo} alt={data.title || ''}/>
    {data.entries?.map((row,i)=><Link key={i} to={url(row)} aria-label={row.name} style={{left:percent(row.x),top:percent(row.y)}}>
      <b>{i+1}</b><span>{row.name}</span></Link>)}
  </div><div className="ly-key">{data.entries?.map((row,i)=><Link key={i} to={url(row)}>{i+1} · {row.name}</Link>)}</div></>;
}
function ids(value:unknown):number[] {
  return (Array.isArray(value) ? value : value ? [value] : []).map(v=>Number(v?.id ?? v?.value ?? v)).filter(n=>Number.isInteger(n)&&n>0);
}
function Collection({data,single=false}:{data:Data;single?:boolean}) {
  const selected=ids(data.products), categories=ids(data.categories);
  if(single && !selected.length)return null;
  const source = (selected.length?'selected':categories.length?'categories':data.offers?'offers':data.best?'sales':'latest') as ProductsListSource;
  const values=selected.length?selected:categories;
  const config={products:{source,source_value:values.length?values:undefined},limit:single?1:8};
  return single||data.grid?<FixedProducts data={config}/>:<ProductsSlider data={config}/>;
}
function Count({value}:{value?:string}) {
  const el=useRef<HTMLElement>(null);
  const [count,setCount]=useState<number>();
  useEffect(()=>{
    if(!value || !/^\d+$/.test(value) || !el.current || typeof IntersectionObserver==='undefined' ||
      !el.current.closest('.ly-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let frame=0;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      const start=performance.now();
      function update(now:number) {
        const ratio=Math.min(1,Math.max(0,(now-start)/900));
        setCount(Math.round(Number(value)*ratio));
        if(ratio<1)frame=requestAnimationFrame(update);
      }
      frame=requestAnimationFrame(update);
    });
    observer.observe(el.current);
    return ()=>{ observer.disconnect(); cancelAnimationFrame(frame) };
  },[value]);
  return <strong ref={el}>{count ?? value}</strong>;
}
function Location({row}:{row:Entry}) {
  const [open,setOpen]=useState(false);
  const { t }=useTranslation();
  return <article><h3>{row.title}</h3><p>{row.place} · {row.hours}</p>
    <details onToggle={e=>setOpen(e.currentTarget.open)}><summary>{t('layen.map')}</summary>
      {open && <iframe loading="lazy" title={row.place} referrerPolicy="no-referrer" src={'https://www.google.com/maps?output=embed&q='+encodeURIComponent(row.place||'')}/>}
    </details>
    {row.url && <Link className="ly-cta" to={url(row)}>{t('layen.go')}</Link>}
  </article>;
}
function section(name:string,content:(data:Data)=>ReactNode) {
  return decorate(function Block({data}:{data:Data}){
    return <div className={'container ly-section ly-section-'+name}>
      {data.title && <h2>{data.title}</h2>}{content(data)}
    </div>;
  });
}
export const layenBlocks={
  window: ({data}:{data:Data})=>data.code?<Dialog row={data} code={data.code}/>:null,
  selection:section('selection',d=><Collection data={d}/>),
  spotlight:section('spotlight',d=><div className="ly-pair"><div><Media row={d}/><p>{d.copy}</p><Countdown value={d.ends}/></div><Collection data={d} single/></div>),
  divider:section('divider',d=><><p>{d.copy}</p><Countdown value={d.ends}/><Button row={d}/></>),
  advantages:section('advantages',d=><div className="ly-cards">{d.entries?.map((r,i)=><article key={i}><i className={r.symbol}/><Count value={r.count}/><h3>{r.title}</h3><p>{r.copy}</p></article>)}</div>),
  questions:section('questions',d=>d.entries?.map((r,i)=><details key={i} open={!!d.first&&i===0}><summary>{r.question}</summary><p>{r.answer}</p></details>)),
  journal:section('journal',d=><div className="ly-rail">{d.entries?.map((r,i)=><Link key={i} to={url(r)}><Media row={r}/><h3>{r.title}</h3><p>{r.copy}</p></Link>)}</div>),
  locations:section('locations',d=><div className="ly-cards">{d.entries?.map((r,i)=><Location key={i} row={r}/>)}</div>),
  stories:section('stories',d=><div className="ly-rail">{d.entries?.map((r,i)=><Dialog key={i} row={r}/>)}</div>),
  compare:section('compare',d=><Comparison data={d}/>),
  look:section('look',d=><Look data={d}/>),
};
