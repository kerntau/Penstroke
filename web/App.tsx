import {useRef,useState} from 'react';
import {clamp,defaultWebConfig,validateConfig,type WebConfig} from './model';
import {useDesignSession} from './use-design-session';
import {useExportJob} from './use-export-job';
import {Preview} from './Preview';
import {MorphNav,type CreativePanel} from './MorphNav';
import {AppHeader} from './AppHeader';
import {PersonPicker} from './PersonPicker';
import {SignaturePanel} from './SignaturePanel';
import {DecorationPanel} from './DecorationPanel';
import {ExportPanel,ExportActions} from './ExportPanel';
import {Icon} from './ui';

function downloadText(text:string,name:string){
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=name;anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function App(){
  const session=useDesignSession();
  const exporter=useExportJob({config:session.config,hasError:!!session.prepared.error,updateConfig:session.update,notify:session.setNotice});
  const [tab,setTab]=useState<CreativePanel>('signature');
  const [previewControlsTarget,setPreviewControlsTarget]=useState<HTMLDivElement|null>(null);
  const [undo,setUndo]=useState<{config:WebConfig;audio:File|null}|null>(null);
  const importInput=useRef<HTMLInputElement>(null);
  const {config,selected,person,scene,prepared,notice,setNotice,update}=session;
  const busy=exporter.busy;

  const importFile=async(file?:File)=>{
    const imported=await session.importFile(file);
    if(imported)exporter.clearAudio();
    if(importInput.current)importInput.current.value='';
  };
  const reset=()=>{
    setUndo({config:structuredClone(config),audio:exporter.audioFile});
    session.setConfig(defaultWebConfig());
    session.setSelected(0);
    exporter.clearAudio();
    setNotice('已恢复初始设计，可以撤销。');
  };
  const undoReset=()=>{
    if(!undo)return;
    session.setConfig(undo.config);
    exporter.setAudioFile(undo.audio);
    setUndo(null);
    setNotice('已撤销重置。');
  };
  const downloadConfig=()=>downloadText(JSON.stringify(validateConfig(config),null,2),'tyx-signature.json');
  const personPicker=<PersonPicker config={config} selected={selected} onSelect={session.setSelected}/>;

  return <div className="app-shell">
    <a className="skip-link" href="#signature-workspace">跳到签名编辑区</a>
    <AppHeader saved={session.saved} hasError={!!prepared.error} busy={busy} onDownload={downloadConfig} onImport={()=>importInput.current?.click()} onReset={reset}/>
    <main className="workspace" id="signature-workspace" tabIndex={-1}>
      <MorphNav active={tab} onActiveChange={setTab} busy={busy} footer={<div className="inspector-view-tools" ref={setPreviewControlsTarget}/>}>
        <fieldset className="inspector-fields" disabled={busy} aria-label={tab==='signature'?'签名设置':tab==='decoration'?'装饰设置':'导出设置'}>
          {tab==='signature'&&<SignaturePanel config={config} selected={selected} person={person} personPicker={personPicker} update={update} changePerson={session.changePerson} onSelect={session.setSelected} onShowDecorations={()=>setTab('decoration')}/>}
          {tab==='decoration'&&<DecorationPanel config={config} person={person} personPicker={personPicker} decorationCategory={session.decorationCategory} onCategoryChange={session.setDecorationCategory} changePerson={session.changePerson}/>}
          {tab==='export'&&<ExportPanel config={config} format={exporter.format} onFormatChange={exporter.setFormat} outputSize={exporter.outputSize} audioFile={exporter.audioFile} audioUrl={exporter.audioUrl} audioDuration={exporter.audioDuration} audition={exporter.audition} chooseAudio={exporter.chooseAudio} clearAudio={exporter.clearAudio} auditionPlayed={exporter.auditionPlayed} reportAudioDuration={exporter.reportAudioDuration} update={update} notify={setNotice}/>}
        </fieldset>
        {tab==='export'&&<ExportActions job={exporter.job} busy={busy} format={exporter.format} hasError={!!prepared.error} onCancel={exporter.cancel} onGenerate={()=>void exporter.generate()}/>}
      </MorphNav>
      <section className="canvas-column" aria-label="作品预览">
        {(notice||prepared.error)&&<div className={['notice',prepared.error?'error':'warning'].join(' ')} role={prepared.error?'alert':'status'}><span>{prepared.error||notice}</span>{undo&&<button disabled={busy} onClick={undoReset}>撤销</button>}{!prepared.error&&<button className="notice-close" aria-label="关闭提示" onClick={()=>{setNotice('');setUndo(null);}}><Icon name="close" size={14}/></button>}</div>}
        {scene?<Preview disabled={busy} controlsTarget={previewControlsTarget} onStartPlayback={exporter.pauseAudition} scene={scene} selected={selected} config={config} audioUrl={exporter.audioUrl} pauseToken={exporter.pauseToken} onSelect={session.setSelected} onDrag={(index,target,dx,dy)=>{
          if(busy)return;session.setSelected(index);update(next=>{const moving=next.people[index];if(target==='signature'){moving.position.x=clamp(moving.position.x+dx,-.45,.45);moving.position.y=clamp(moving.position.y+dy,-.45,.45);}else{moving.decoration.offsetX=clamp(moving.decoration.offsetX+dx,-.45,.45);moving.decoration.offsetY=clamp(moving.decoration.offsetY+dy,-.45,.45);}});
        }}/>:<div className="canvas-empty"><Icon name="pen" size={32}/><h2 className="title-3">写下名字，开始设计</h2><p className="body-6">在签名设置中输入英文名字或拼音，即可生成预览。</p></div>}
        {!!scene?.warnings?.length&&<div className="notice warning" role="status">{scene.warnings.join('；')}</div>}
      </section>
    </main>
    <input className="sr-only" ref={importInput} type="file" accept="application/json,.json" aria-label="导入签名配置文件" onChange={event=>void importFile(event.target.files?.[0])}/>
  </div>;
}
