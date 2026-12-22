import React from 'react'
import {frame, glyphs, info} from './motion.mjs'

const fill={position:'absolute',inset:0}
export function Particles({styles,style}) {
  return <div aria-hidden="true" style={{...fill,overflow:'hidden',pointerEvents:'none',...style}}>
    {styles.map((s,i)=><i key={i} style={s}/>)}
  </div>
}
export function FrameMotion({id,f,fps,options={},children,style,itemStyle,text,as:Tag='div'}) {
  const {kind}=info(id)
  if(kind==='fx') return <Particles styles={frame(id,f,fps,options)} style={style}/>
  if(kind==='one') return <Tag style={{...style,...frame(id,f,fps,options)[0]}}>{children}</Tag>
  const items=text!=null?glyphs(text):React.Children.toArray(children)
  if(!items.length||(kind==='pair'&&items.length!==2)) throw new RangeError(`Invalid children for ${id}`)
  const styles=frame(id,f,fps,{...options,count:items.length})
  if(kind==='pair') return <Tag style={{position:'relative',overflow:'hidden',...style}}>
    {items.map((child,i)=><div key={i} style={{...fill,...itemStyle,...styles[i]}}>{child}</div>)}
  </Tag>
  return <Tag style={style} aria-label={text}>
    {items.map((child,i)=>text!=null
      ? <span aria-hidden="true" key={i} style={{display:'inline-block',whiteSpace:'pre',...itemStyle,...styles[i]}}>{child}</span>
      : <div key={i} style={{...itemStyle,...styles[i]}}>{child}</div>)}
  </Tag>
}
