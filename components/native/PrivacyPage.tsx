import type {NativeRouteProps} from './registry'
import {Copy,Intro} from './Copy'
export default function Privacy(p:NativeRouteProps){return <div className="pagePrivacy"><Intro {...p}/><Copy {...p}/></div>}
