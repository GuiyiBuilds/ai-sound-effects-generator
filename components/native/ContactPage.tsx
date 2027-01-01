import Message from "./Message"
import {uiStringsFor} from "../../lib/ui-strings"
import type {NativeRouteProps} from './registry'
import {Copy,Intro} from './Copy'
export default function Contact(p:NativeRouteProps){return <div className="pageContact"><Intro {...p}/><div className="ss-lines support"><Message u={uiStringsFor(p.config.language)}/><div><Copy {...p}/></div></div></div>}
