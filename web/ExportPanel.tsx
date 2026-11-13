import type {RefObject} from 'react';
import type {WebConfig} from './model';
import type {ExportJob,OutputFormat} from './use-export-job';
import {Details,Icon,Range} from './ui';

type ExportPanelProps={
  config:WebConfig;
  format:OutputFormat;
  onFormatChange:(format:OutputFormat)=>void;
  outputSize:{width:number;height:number};
  audioFile:File|null;
  audioUrl?:string;
  audioDuration:number;
  audition:RefObject<HTMLAudioElement|null>;
  chooseAudio:(file?:File)=>void;
  clearAudio:()=>void;
  auditionPlayed:()=>void;
  reportAudioDuration:(duration:number)=>void;
  update:(fn:(next:WebConfig)=>void)=>void;
  notify:(message:string)=>void;
};

export function ExportPanel({config,format,onFormatChange,outputSize,audioFile,audioUrl,audioDuration,audition,chooseAudio,clearAudio,auditionPlayed,reportAudioDuration,update,notify}:ExportPanelProps){
  return <div className="inspector-cards">
    <section className="inspector-group">
      <h2 className="group-title">带走你的签名</h2>
      <div className="format-switch" role="group" aria-label="导出格式">
        <button type="button" className="output-choice" aria-pressed={format==='mp4'} disabled={config.canvas.transparent} title={config.canvas.transparent?'透明背景请使用 GIF；关闭透明背景后可选择 MP4':'普通视频，可选配乐'} onClick={()=>onFormatChange('mp4')}>MP4<small>视频</small></button>
        <button type="button" className="output-choice" aria-pressed={format==='gif'} onClick={()=>onFormatChange('gif')}>GIF<small>动图</small></button>
      </div>
      <p className="export-note">{format==='gif'?(config.canvas.transparent?'透明动图，可叠加使用；GIF 不包含音频。':'循环动图，使用当前背景色；GIF 不包含音频。'):'普通视频，支持配乐。画幅、时长和背景在“签名”页调整。'}</p>
      <div className="export-inline-summary">{format.toUpperCase()} · {outputSize.width} × {outputSize.height} · {format==='gif'?20:30} 帧/秒</div>
    </section>
    {format==='mp4'&&<section className="inspector-group setting-card-audio" aria-label="背景音乐">
      <h2 className="group-title">背景音乐 <small>可选</small></h2>
      <label className="audio-attach" onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();chooseAudio(event.dataTransfer.files[0]);}}><Icon name="music" size={16}/><span>{audioFile?'更换音乐':'添加音乐'}<small>本机音频文件</small></span><Icon name="upload" size={14}/><input className="file-input" aria-label="上传音乐" type="file" accept="audio/*" onChange={event=>{chooseAudio(event.target.files?.[0]);event.target.value='';}}/></label>
      {audioFile&&<div className="audio-card"><strong>{audioFile.name}</strong><button className="icon-button" aria-label="移除音乐" onClick={clearAudio}><Icon name="close" size={13}/></button>{audioUrl&&<audio key={audioUrl} ref={audition} onPlay={auditionPlayed} src={audioUrl} controls preload="metadata" onLoadedMetadata={event=>reportAudioDuration(event.currentTarget.duration)} onError={()=>notify('无法读取这段音频，请换一段浏览器能播放的音频。')}/>}</div>}
      {audioFile&&<Details title="音乐设置"><div className="advanced-grid">
        <Range title="音乐起点" value={config.audio.start} min={0} max={Math.max(1,Math.min(3600,audioDuration||60))} step={.1} suffix="秒" onChange={value=>update(next=>{next.audio.start=value;})}/>
        <Range title="音乐音量" value={config.audio.volume} min={0} max={1} step={.05} onChange={value=>update(next=>{next.audio.volume=value;})}/>
        <Range title="淡入" value={config.audio.fadeIn} min={0} max={3} step={.05} suffix="秒" onChange={value=>update(next=>{next.audio.fadeIn=value;})}/>
        <Range title="淡出" value={config.audio.fadeOut} min={0} max={3} step={.05} suffix="秒" onChange={value=>update(next=>{next.audio.fadeOut=value;})}/>
      </div></Details>}
    </section>}
  </div>;
}

export function ExportActions({job,busy,format,hasError,onCancel,onGenerate}:{job:ExportJob;busy:boolean;format:OutputFormat;hasError:boolean;onCancel:()=>void;onGenerate:()=>void}){
  return <div className="export-inline-actions">
    {job.status!=='idle'&&<div className={['export-progress',job.status==='error'?'notice error':''].join(' ')} data-status={job.status} role="status"><span>{job.stage}</span>{busy&&<div className="progress-track" role="progressbar" aria-label="文件生成进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(job.progress*100)}><span style={{transform:'scaleX('+job.progress+')'}}/></div>}</div>}
    {job.status==='done'&&job.url&&<div className={['export-result',job.transparent?'is-transparent':''].join(' ')}>{job.format==='gif'?<img src={job.url} className="export-result-image" alt={job.transparent?'透明 GIF 导出结果':'GIF 导出结果'}/>:<video src={job.url} controls playsInline preload="metadata" className="export-result-video"/>}</div>}
    <div className="export-actions">
      {busy?<button className="button secondary" onClick={onCancel}>取消导出</button>:<>
        {job.status==='done'&&job.url&&<a className="button primary" href={job.url} download={job.fileName}><Icon name="download" size={15}/>{job.format==='gif'?'下载 GIF':'下载视频'}</a>}
        <button className={['button',job.status==='done'?'secondary':'primary'].join(' ')} disabled={hasError} onClick={onGenerate}><Icon name="download" size={15}/>{job.status==='done'?'重新生成':'生成 '+format.toUpperCase()}</button>
      </>}
    </div>
  </div>;
}
