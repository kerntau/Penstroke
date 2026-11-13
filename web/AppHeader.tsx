import {Icon,UtilityMenu} from './ui';
import {ThemeSelector} from './ThemeSelector';

export function AppHeader({saved,hasError,busy,onDownload,onImport,onReset}:{saved:string;hasError:boolean;busy:boolean;onDownload:()=>void;onImport:()=>void;onReset:()=>void}){
  return <header className="topbar">
    <div className="brand"><span className="brand-mark"><svg className="brand-glyph" viewBox="0 0 64 64" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M23 52C22 41 23 26 24 14C34 10 43 16 42 25C41 33 32 36 24 33"/></svg></span><div className="brand-copy"><h1 className="brand-title">Penstroke <span>· 签名动画</span></h1><span className="brand-subtitle">把名字，写成自己的样子</span></div></div>
    <div className="top-actions">
      <span className="save-state" role="status" aria-label={saved} title={saved}><span className={['save-dot',hasError?'is-unsaved':''].join(' ')} aria-hidden="true"/><span className="save-state-label">{saved}</span></span>
      <ThemeSelector/>
      <UtilityMenu>
        <button disabled={busy||hasError} onClick={onDownload}><Icon name="file" size={15}/>下载配置</button>
        <button disabled={busy} onClick={onImport}><Icon name="upload" size={15}/>导入配置</button>
        <button disabled={busy} onClick={onReset}><Icon name="reset" size={15}/>重置设计</button>
      </UtilityMenu>
    </div>
  </header>;
}
