import type {NativeRouteProps} from './registry'
import {Copy,Intro} from './Copy'
export default function Cookies(p:NativeRouteProps){return <div className="pageCookies"><Intro {...p}/><Copy {...p}/></div>}
