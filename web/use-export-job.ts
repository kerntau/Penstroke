import {useEffect,useRef,useState} from 'react';
import {canvasSize,clamp,validateConfig,type WebConfig} from './model';

export type OutputFormat='mp4'|'gif';
export type ExportJob={status:'idle'|'checking'|'working'|'done'|'error'|'cancelled';progress:number;stage:string;url?:string;fileName?:string;format?:OutputFormat;transparent?:boolean};
const idle:ExportJob={status:'idle',progress:0,stage:''};

/**
 * 导出任务：格式、音频、进度与生成动作。
 * 组件只读取任务快照并触发动作，编码细节仍按需加载。
 */
export function useExportJob({config,hasError,updateConfig,notify}:{config:WebConfig;hasError:boolean;updateConfig:(fn:(next:WebConfig)=>void)=>void;notify:(message:string)=>void}){
  const [format,setFormat]=useState<OutputFormat>(config.canvas.transparent?'gif':'mp4');
  const [job,setJob]=useState<ExportJob>(idle);
  const [pauseToken,setPauseToken]=useState(0);
  const [audioFile,setAudioFile]=useState<File|null>(null);
  const [audioUrl,setAudioUrl]=useState<string>();
  const [audioDuration,setAudioDuration]=useState(0);
  const audition=useRef<HTMLAudioElement>(null),abort=useRef<AbortController|null>(null),lastUrl=useRef<string|undefined>(undefined);
  const busy=job.status==='checking'||job.status==='working';

  useEffect(()=>{if(config.canvas.transparent)setFormat('gif');},[config.canvas.transparent]);
  useEffect(()=>{
    if(!audioFile){setAudioUrl(undefined);setAudioDuration(0);return;}
    const url=URL.createObjectURL(audioFile);setAudioUrl(url);
    return ()=>URL.revokeObjectURL(url);
  },[audioFile]);
  useEffect(()=>{
    if(lastUrl.current){URL.revokeObjectURL(lastUrl.current);lastUrl.current=undefined;}
    setJob(current=>current.status==='done'?idle:current);
  },[config,audioFile,format]);
  useEffect(()=>()=>{abort.current?.abort();if(lastUrl.current)URL.revokeObjectURL(lastUrl.current);},[]);

  const chooseAudio=(file?:File)=>{
    if(!file||busy)return;
    if(file.size>200*1024*1024){notify('这段音频超过 200 MB，请选择较短的音频片段。');return;}
    setAudioFile(file);setAudioDuration(0);updateConfig(next=>{next.audio.start=0;});
  };
  const clearAudio=()=>setAudioFile(null);
  const pauseAudition=()=>audition.current?.pause();
  const auditionPlayed=()=>setPauseToken(value=>value+1);
  const reportAudioDuration=(duration:number)=>setAudioDuration(Number.isFinite(duration)?duration:0);

  const generate=async()=>{
    if(busy||hasError)return;
    const outputFormat:OutputFormat=config.canvas.transparent?'gif':format;
    setPauseToken(value=>value+1);audition.current?.pause();
    setJob({status:'checking',progress:0,stage:outputFormat==='gif'?'正在准备 GIF…':'正在检查当前浏览器…'});
    const controller=new AbortController();abort.current=controller;
    try{
      const snapshot=validateConfig(structuredClone(config));
      const onProgress=(progress:number,stage:string)=>setJob({status:'working',progress:clamp(progress,0,1),stage});
      let blob:Blob;
      if(outputFormat==='gif'){
        const {exportGif}=await import('./gif-export');
        if(controller.signal.aborted)throw new DOMException('已取消','AbortError');
        blob=await exportGif(snapshot,{signal:controller.signal,onProgress});
      }else{
        const {checkExportSupport,exportVideo}=await import('./export');
        const support=await checkExportSupport(snapshot,audioFile);
        if(controller.signal.aborted)throw new DOMException('已取消','AbortError');
        if(!support.supported)throw new Error(support.reason??'当前浏览器无法导出 MP4，请换系统浏览器或电脑重试。');
        setJob({status:'working',progress:0,stage:'准备绘制…'});
        blob=await exportVideo(snapshot,{audioFile,signal:controller.signal,onProgress});
      }
      if(controller.signal.aborted)throw new DOMException('已取消','AbortError');
      if(lastUrl.current)URL.revokeObjectURL(lastUrl.current);
      const url=URL.createObjectURL(blob);lastUrl.current=url;
      const names=snapshot.people.slice(0,snapshot.mode==='couple'?2:1).map(next=>next.name.replace(/[^a-z0-9-]/gi,'')).join('-');
      setJob({status:'done',progress:1,stage:outputFormat==='gif'?'GIF 已生成，可以下载了。':'视频已生成，可以下载了。',url,format:outputFormat,transparent:outputFormat==='gif'&&snapshot.canvas.transparent,fileName:'tyx-'+(names||'signature')+'-'+snapshot.canvas.aspect+'.'+outputFormat});
    }catch(error){
      if(controller.signal.aborted||(error instanceof DOMException&&error.name==='AbortError'))setJob({status:'cancelled',progress:0,stage:'已取消，设计已保留。'});
      else setJob({status:'error',progress:0,stage:error instanceof Error?error.message:'导出失败，请重试。'});
    }finally{abort.current=null;}
  };
  const cancel=()=>{abort.current?.abort();setJob(current=>({...current,stage:'正在取消…'}));};

  const ratio=canvasSize(config.canvas.aspect),gifScale=960/Math.max(ratio.width,ratio.height);
  const outputSize=format==='gif'?{width:Math.round(ratio.width*gifScale),height:Math.round(ratio.height*gifScale)}:ratio;

  return {format,setFormat,job,busy,pauseToken,audioFile,setAudioFile,audioUrl,audioDuration,audition,chooseAudio,clearAudio,pauseAudition,auditionPlayed,reportAudioDuration,generate,cancel,outputSize};
}
