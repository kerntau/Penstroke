import type {WebConfig} from './model';

export function PersonPicker({config,selected,onSelect}:{config:WebConfig;selected:0|1;onSelect:(index:0|1)=>void}){
  if(config.mode!=='couple')return null;
  return <div className="person-tabs" role="group" aria-label="编辑哪一组签名">
    {([0,1] as const).map(index=><button key={index} className={['person-tab',selected===index?'active':''].join(' ')} aria-pressed={selected===index} onClick={()=>onSelect(index)}>
      <span className="person-dot" style={{background:config.people[index].ink.color,borderColor:config.people[index].glow.color}}/>
      {index===0?'第一位':'第二位'}<span className="mini-label">{config.people[index].name||'未命名'}</span>
    </button>)}
  </div>;
}
