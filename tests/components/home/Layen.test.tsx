import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, screen, act } from '@testing-library/react';
import { Countdown } from '../../../app/components/home/Countdown';
import { layenBlocks } from '../../../app/components/home/LayenBlocks';
import { PageGroups, layoutClasses } from '../../../app/components/layout/Layen';
import manifest from '../../../twilight.json';

vi.mock('@salla.sa/twilight-theme-engine/i18n',()=>({useTranslation:()=>({t:(key:string)=>key})}));
vi.mock('@salla.sa/twilight-theme-engine/common',()=>({Link:({to,...rest}:{to:string})=><a href={to} {...rest}/>}));
vi.mock('../../../app/components/home/FixedProducts',()=>({FixedProducts:()=>null}));
vi.mock('../../../app/components/home/ProductsSlider',()=>({ProductsSlider:({data}:{data:unknown})=><output>{JSON.stringify(data)}</output>}));
afterEach(()=>vi.useRealTimers());

describe('Layen React',()=>{
  it('declares every custom block and the React engine',()=>{
    expect(manifest.type).toBe('react');
    for(const id of Object.keys(layenBlocks)) expect(manifest.components.some(c=>c.path==='home.'+id)).toBe(true);
    expect(manifest.settings.filter(f=>f.type!=='static').length).toBeGreaterThan(48);
    expect(layoutClasses({ly_motion:false})).not.toContain('ly-motion');
  });
  it('clips the comparison at the selected point',()=>{
    const {container}=render(<layenBlocks.compare data={{before:'a',after:'b'}}/>);
    fireEvent.change(screen.getByRole('slider'),{target:{value:'78'}});
    expect((container.querySelector('.ly-compare') as HTMLElement).style.getPropertyValue('--cut')).toBe('78%');
  });
  it('positions shoppable links and filters groups',()=>{
    render(<PageGroups><layenBlocks.look data={{tab:'A',entries:[{name:'Mask',x:'25',y:'66',url:'/p1'}]}}/>
      <layenBlocks.questions data={{tab:'B',entries:[{question:'When?',answer:'Today'}]}}/></PageGroups>);
    expect(screen.getByRole('link',{name:'Mask'}).style.left).toBe('25%');
    fireEvent.click(screen.getByRole('button',{name:'B'}));
    expect(screen.queryByRole('link',{name:'Mask'})).toBeNull();
    expect(screen.getByText('When?')).toBeTruthy();
  });
  it('maps selected product IDs and enables shimmer',()=>{
    const {container}=render(<layenBlocks.selection data={{products:[{id:37},42],shine:true}}/>);
    expect(container.querySelector('.ly-shine')?.textContent).toContain('[37,42]');
  });
  it('stops the countdown at the Riyadh deadline',()=>{
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'));
    const {container}=render(<Countdown value="2026-12-01T15:00:02"/>);
    expect(container.textContent).toContain('00 : 00 : 02');
    act(()=>vi.advanceTimersByTime(2000));
    expect(container.textContent).toBe('');
  });
});
