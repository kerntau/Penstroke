import {useEffect,useMemo,useRef,useState} from 'react';
import {defaultWebConfig,loadConfig,parseConfigFile,saveConfig,validateConfig,type PersonConfig,type WebConfig} from './model';
import {prepareScene,type PreparedScene} from './renderer';
import {categoryForDecoration,type DecorationCategory} from './decoration-catalog';

type PreparedResult={scene:PreparedScene|null;error:string};

function directFontConfig(config:WebConfig):WebConfig{
  const next=structuredClone(config);
  next.people.forEach(person=>{person.scheme='classic';person.font.family='tyx-brush';person.font.size=240;});
  return next;
}

/**
 * 设计会话：配置读取、实时校验、自动保存与配置导入。
 * 面板和导出流程只通过这里读写设计，不再各自持有配置副本。
 */
export function useDesignSession(){
  const [initial]=useState(()=>{
    try{const loaded=loadConfig(window.localStorage);return {...loaded,config:directFontConfig(loaded.config)};}
    catch{return {config:defaultWebConfig(),warning:'浏览器暂时无法保存配置，你仍可设计并下载作品。'};}
  });
  const [config,setConfig]=useState<WebConfig>(initial.config);
  const [selected,setSelected]=useState<0|1>(0);
  const [decorationCategory,setDecorationCategory]=useState<DecorationCategory>(()=>categoryForDecoration(initial.config.people[0].decoration.id)??'pets');
  const [notice,setNotice]=useState(initial.warning??'');
  const [saved,setSaved]=useState('已在此浏览器保存');
  const lastGood=useRef<PreparedScene|null>(null);

  const prepared=useMemo<PreparedResult>(()=>{
    try{return {scene:prepareScene(validateConfig(config)),error:''};}
    catch(error){return {scene:null,error:error instanceof Error?error.message:'暂时无法绘制，请检查参数'};}
  },[config]);
  if(prepared.scene)lastGood.current=prepared.scene;

  const scene=prepared.scene??lastGood.current;
  const person=config.people[selected];
  const update=(fn:(next:WebConfig)=>void)=>setConfig(current=>{const next=structuredClone(current);fn(next);return next;});
  const changePerson=(fn:(next:PersonConfig)=>void)=>update(next=>fn(next.people[selected]));

  useEffect(()=>{const category=categoryForDecoration(person.decoration.id);if(category)setDecorationCategory(category);},[selected,person.decoration.id]);
  useEffect(()=>{
    if(prepared.error){setSaved('修改尚未保存');return;}
    setSaved('正在保存…');
    const timer=setTimeout(()=>{try{saveConfig(window.localStorage,config);setSaved('已在此浏览器保存');}catch{setSaved('本地保存不可用');}},300);
    return ()=>clearTimeout(timer);
  },[config,prepared.error]);

  /** 导入配置文件；成功时返回 true，由调用方决定是否清理音频。 */
  const importFile=async(file?:File):Promise<boolean>=>{
    if(!file)return false;
    try{
      if(file.size>1024*1024)throw new Error('配置文件过大，请选择本工具导出的 JSON 配置');
      setConfig(directFontConfig(parseConfigFile(await file.text())));
      setSelected(0);
      setNotice('配置已导入。若需要音乐，请重新选择音频文件。');
      return true;
    }catch(error){
      setNotice(error instanceof Error?error.message:'配置导入失败');
      return false;
    }
  };

  return {config,setConfig,selected,setSelected,person,scene,prepared,saved,notice,setNotice,decorationCategory,setDecorationCategory,update,changePerson,importFile};
}
