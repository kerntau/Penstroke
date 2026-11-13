import type {ReactNode} from 'react';
import type {PersonConfig,WebConfig} from './model';
import {decorationCatalog,decorationCategories,type DecorationCategory} from './decoration-catalog';
import {DecorationThumbnail} from './DecorationThumbnail';
import {Icon,Section} from './ui';

type DecorationPanelProps={
  config:WebConfig;
  person:PersonConfig;
  personPicker:ReactNode;
  decorationCategory:DecorationCategory;
  onCategoryChange:(category:DecorationCategory)=>void;
  changePerson:(fn:(next:PersonConfig)=>void)=>void;
};

export function DecorationPanel({config,person,personPicker,decorationCategory,onCategoryChange,changePerson}:DecorationPanelProps){
  return <div className="inspector-cards">
    <section className="inspector-group">
      <div className="group-label">给名字一点表情</div>
      {personPicker}
      <Section title="装饰图案" icon="sparkle">
        <div className="decoration-library-head"><span className="caption-5">当前：{decorationCatalog.find(item=>item.id===person.decoration.id)?.label??'无装饰'}</span><button type="button" className="decoration-clear" aria-pressed={person.decoration.id==='none'} onClick={()=>changePerson(next=>{next.decoration.id='none';})}><Icon name="none" size={14}/>无装饰</button></div>
        <div className="decoration-categories" role="group" aria-label="装饰分类">{decorationCategories.map(category=><button type="button" className="decoration-category" key={category.id} aria-pressed={decorationCategory===category.id} onClick={()=>onCategoryChange(category.id)}>{category.label}</button>)}</div>
        <div className="decoration-grid" role="group" aria-label={decorationCategories.find(category=>category.id===decorationCategory)?.label+'图案'}>{decorationCatalog.filter(item=>item.category===decorationCategory).map(item=><button type="button" key={item.id} className={['decoration-choice',person.decoration.id===item.id?'selected':''].join(' ')} aria-pressed={person.decoration.id===item.id} onClick={()=>changePerson(next=>{next.decoration.id=item.id;})}><DecorationThumbnail id={item.id} person={person} background={config.canvas.background} transparent={config.canvas.transparent}/><span>{item.label}</span></button>)}</div>
      </Section>
      <p className="export-note">图案大小和位置在“签名”页与画布中调整。</p>
    </section>
  </div>;
}
