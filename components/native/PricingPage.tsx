import type {NativeRouteProps} from './registry'
import {Copy,Intro} from './Copy'
export default function Pricing(p:NativeRouteProps){return <div className="pagePricing"><Intro {...p}/><Copy {...p}/></div>}
