export type GlassQuality = 'lite' | 'auto' | 'full'
export type GlassTone = 'cool' | 'warm'
export type GlassButtonVariant = 'primary' | 'danger' | 'rose'
export type GlassFeedbackStatus = 'success' | 'error' | 'warn'

export interface GlassChangeDetail {
  readonly value: string
  readonly tab: HTMLButtonElement
  readonly panel: HTMLElement | null
}

export type GlassChangeEvent = CustomEvent<GlassChangeDetail>
export type GlassCleanup = () => void

export function mountGlass(root: Element): GlassCleanup
