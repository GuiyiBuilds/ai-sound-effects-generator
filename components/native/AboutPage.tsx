import type {NativeRouteProps} from './registry'
import {Copy,Intro} from './Copy'
export default function About(p:NativeRouteProps){return <div className="pageAbout"><Intro {...p}/><Copy {...p}/></div>}
