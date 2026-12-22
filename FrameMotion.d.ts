import type {CSSProperties, ElementType, ReactElement, ReactNode} from 'react'
import type {MotionStyle, Options} from './motion.mjs'
export function FrameMotion(props:{
  id:string
  f:number
  fps:number
  options?:Options
  children?:ReactNode
  style?:CSSProperties
  itemStyle?:CSSProperties
  text?:string
  as?:ElementType
}):ReactElement
export function Particles(props:{styles:MotionStyle[],style?:CSSProperties}):ReactElement
