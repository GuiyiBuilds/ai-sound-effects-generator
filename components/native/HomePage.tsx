import type {NativeRouteProps} from './registry'
import {Copy} from './Copy'
import Generator from './Generator'
import {uiStringsFor} from '../../lib/ui-strings'
export default function Home(p:NativeRouteProps){return <><section className="ss-hero ss-lines"><div className="ss-hero-head"><h1>{p.content.h1}</h1></div><div className="ss-hero-tool"><Generator u={uiStringsFor(p.config.language)}/></div><p>{p.content.heroText}</p></section><Copy {...p}/></>}
