import type {ReactNode} from 'react';
import type {PersonConfig,WebConfig} from './model';
import {ColorField,Icon,Range,Section,Toggle} from './ui';

type SignaturePanelProps={
  config:WebConfig;
  selected:0|1;
  person:PersonConfig;
  personPicker:ReactNode;
  update:(fn:(next:WebConfig)=>void)=>void;
  changePerson:(fn:(next:PersonConfig)=>void)=>void;
  onSelect:(index:0|1)=>void;
  onShowDecorations:()=>void;
};

export function SignaturePanel({config,selected,person,personPicker,update,changePerson,onSelect,onShowDecorations}:SignaturePanelProps){
  const invalidName=!/[a-z]/i.test(person.name)||!/^[A-Za-z '\-]+$/.test(person.name);
  return <div className="inspector-cards">
    <section className="inspector-group" aria-label="签名与装饰调整">
      <div className="group-label">你的签名</div>
      <Toggle title="情侣签名" checked={config.mode==='couple'} onChange={value=>{update(next=>{next.mode=value?'couple':'single';});if(!value)onSelect(0);}}/>
      {personPicker}
      <Section title={config.mode==='couple'?(selected===0?'第一位的签名':'第二位的签名'):'写下你的名字'} icon="pen">
        <label className="field"><span className="field-label">英文名字或拼音</span><input className="name-input" aria-label="签名姓名" aria-invalid={invalidName} aria-describedby={invalidName?'signature-name-error':undefined} value={person.name} maxLength={40} placeholder="例如 TYX、Li Xin" spellCheck={false} autoComplete="off" onChange={event=>changePerson(next=>{next.name=event.target.value;})}/></label>
        {invalidName&&<p className="field-error caption-4" id="signature-name-error">请输入英文字母或拼音，可保留空格、撇号和连字符。</p>}
      </Section>
      <ColorField key={'signature-color-'+selected} title="签名颜色" value={person.ink.color} editable onChange={value=>changePerson(next=>{next.ink.color=value;next.glow.color=value;})}/>
      <div className="two-field-row">
        <Range title="签名大小" value={person.position.scale} min={.45} max={1.5} step={.05} suffix="×" onChange={value=>changePerson(next=>{next.position.scale=value;})}/>
        <Range title="笔迹粗细" value={person.font.penWidth} min={.5} max={2} step={.05} suffix="×" onChange={value=>changePerson(next=>{next.font.penWidth=value;})}/>
      </div>
      {person.decoration.id!=='none'?<Range title="装饰大小" value={person.decoration.scale} min={.5} max={1.5} step={.05} suffix="×" onChange={value=>changePerson(next=>{next.decoration.scale=value;})}/>:<button className="button secondary" onClick={onShowDecorations}><Icon name="sparkle" size={15}/>选择装饰图案</button>}
      <Toggle title="开头与收尾动画" checked={config.animation.introOutroEnabled} onChange={value=>update(next=>{next.animation.introOutroEnabled=value;})}/>
    </section>
    <section className="inspector-group" aria-label="画面与节奏调整">
      <h2 className="group-title">画面与节奏</h2>
      <div className="field-label">画幅</div>
      <div className="format-switch" role="group" aria-label="画面比例">
        {([['landscape','横屏','16:9'],['portrait','竖屏','9:16'],['square','方形','1:1']] as const).map(([id,label,size])=><button type="button" className="format-option" key={id} aria-pressed={config.canvas.aspect===id} onClick={()=>update(next=>{next.canvas.aspect=id;})}>{label}<small>{size}</small></button>)}
      </div>
      <Range title="动画时长" value={config.timing.duration} min={3} max={15} step={.5} suffix="秒" onChange={value=>update(next=>{next.timing.duration=value;next.timing.hold=Math.min(next.timing.hold,value-2);})}/>
      <ColorField title="背景" value={config.canvas.background} onChange={value=>update(next=>{next.canvas.background=value;})}/>
      <Toggle title="透明背景" checked={config.canvas.transparent} onChange={value=>{update(next=>{next.canvas.transparent=value;});}}/>
      {config.canvas.transparent&&<p className="export-note">已使用透明背景，导出格式为 GIF。</p>}
    </section>
  </div>;
}
