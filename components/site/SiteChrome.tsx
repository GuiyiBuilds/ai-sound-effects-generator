'use client'
import {usePathname} from 'next/navigation'
import type {SiteConfig,Route} from '../../lib/site-config'
import {uiStringsFor} from '../../lib/ui-strings'
import {SiteEvents} from '../SiteEvents'
type Props={config: SiteConfig; route?: Route; currentPath?: string}
function Brand({config}:Props){return <a href="/" className="soundBrand"><img width="38" height="38" src={config.brandLogo||undefined} alt=""/>{uiStringsFor(config.language).soundBrand}</a>}
export function SiteHeader({ config, ...props }: { config: SiteConfig; currentPath?: string; route?: Route }) {
const path=usePathname(); const t=uiStringsFor(config.language)
const links=[...config.nav,{href:'/about/',label:t.soundAbout},{href:'/contact/',label:t.soundContact}].map(l=><a key={l.href} href={l.href} aria-current={(props.currentPath||path)===l.href?'page':undefined}>{l.label}</a>)
return <><SiteEvents/><a className="soundSkip" href="#main">{t.skipSound}</a><header className="ss-header ss-lines"><div className="ss-header-row"><Brand config={config}/><nav className="ss-cluster soundWide">{links}</nav><details className="soundMenu"><summary>{t.soundMenu}</summary><nav>{links}</nav></details></div></header></>}
export function SiteFooter(props:Props){const {config}=props;return <footer className="ss-footer ss-lines"><div className="ss-footer-row"><div className="ss-footer-columns"><Brand {...props}/>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</div><div className="ss-footer-small">© {uiStringsFor(config.language).soundBrand} · {config.footerNote}</div></div></footer>}
