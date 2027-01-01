import type {NativeRouteProps} from './registry'
import {Copy,Intro} from './Copy'
export default function Terms(p:NativeRouteProps){return <div className="pageTerms"><Intro {...p}/><Copy {...p}/></div>}
