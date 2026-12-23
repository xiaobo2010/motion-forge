const activeInstances = new WeakMap()

const PRESS_SELECTOR =
  'button, a[href], [role="button"], .mf-glass-btn, [role="tab"]'
const TABLIST_SELECTOR = '.mf-glass-tabs[role="tablist"]'
const INDICATOR_CLASS = 'mf-glass-indicator'
const READY_CLASS = 'mf-glass-ready'
const DRAGGING_CLASS = 'mf-glass-dragging'
const PRESSED_CLASS = 'mf-glass-pressed'

function getTabValue(tab) {
  return tab.dataset?.value || tab.id || tab.getAttribute('aria-controls') || ''
}

function isTabEnabled(tab) {
  return tab.disabled !== true && tab.getAttribute('aria-disabled') !== 'true'
}

function escapeId(id) {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(id)
  }
  return id.replace(/([^\w-])/g, '\\$1')
}

function findPanel(root, id, doc) {
  if (!id) return null
  const local = root.querySelector(`#${escapeId(id)}`)
  if (local) return local
  if (doc && typeof doc.getElementById === 'function') {
    const el = doc.getElementById(id)
    if (el && root.contains(el)) return el
  }
  return null
}

function releaseCapture(element, pointerId) {
  if (pointerId === null || pointerId === undefined) return
  try {
    if (typeof element.hasPointerCapture === 'function' && element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId)
    } else {
      element.releasePointerCapture?.(pointerId)
    }
  } catch {
    return
  }
}

export function mountGlass(root) {
  if (!root || typeof root.querySelectorAll !== 'function') {
    throw new TypeError('mountGlass expects a DOM Element')
  }

  const existing = activeInstances.get(root)
  if (existing) existing()

  const doc = root.ownerDocument || (typeof document !== 'undefined' ? document : null)
  const win = doc?.defaultView || (typeof window !== 'undefined' ? window : null)
  let disposed = false

  const tablists = Array.from(root.querySelectorAll(TABLIST_SELECTOR))
  const teardowns = []
  const measurers = []

  const prefersReducedMotion = () =>
    Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  for (const tablist of tablists) {
    const tabs = Array.from(tablist.children).filter(
      (child) => typeof child.matches === 'function' && child.matches('button[role="tab"]')
    )
    if (tabs.length === 0) continue

    let indicator = Array.from(tablist.children).find(
      (child) => child.classList?.contains(INDICATOR_CLASS)
    )
    let createdIndicator = false
    if (!indicator && doc) {
      indicator = doc.createElement('span')
      indicator.className = INDICATOR_CLASS
      indicator.setAttribute('aria-hidden', 'true')
      tablist.insertBefore(indicator, tablist.firstChild)
      createdIndicator = true
    }

    let activeTab =
      tabs.find((tab) => tab.getAttribute('aria-selected') === 'true' && isTabEnabled(tab)) ||
      tabs.find(isTabEnabled) ||
      null
    let indicatorLeft = 0
    let indicatorWidth = 0
    let isDragging = false
    let activePointerId = null
    let dragStartX = 0
    let dragOffset = 0
    let suppressClick = false
    let suppressTimer = 0

    const clearSuppressClick = () => {
      suppressClick = false
      if (suppressTimer && win) {
        win.clearTimeout(suppressTimer)
        suppressTimer = 0
      }
    }

    const armSuppressClick = () => {
      clearSuppressClick()
      suppressClick = true
      if (win && typeof win.setTimeout === 'function') {
        suppressTimer = win.setTimeout(clearSuppressClick, 350)
      }
    }

    const applyTransform = () => {
      if (!indicator) return
      indicator.style.width = `${indicatorWidth}px`
      indicator.style.transform = `translate3d(${indicatorLeft + dragOffset}px, 0, 0)`
    }

    const measure = () => {
      if (disposed || !indicator || !activeTab) {
        indicator?.classList.remove(READY_CLASS)
        return
      }
      const activeRect = activeTab.getBoundingClientRect()
      const hostRect = tablist.getBoundingClientRect()
      if (activeRect.width <= 0 && activeRect.height <= 0) {
        indicator.classList.remove(READY_CLASS)
        return
      }
      indicatorLeft = activeRect.left - hostRect.left + tablist.scrollLeft - (tablist.clientLeft || 0)
      indicatorWidth = activeRect.width
      applyTransform()
      indicator.classList.add(READY_CLASS)
    }

    const syncSelection = (selected, emit, focus) => {
      if (!selected || !isTabEnabled(selected)) return
      const changed = selected !== activeTab
      activeTab = selected
      let selectedPanel = null

      for (const tab of tabs) {
        const isSelected = tab === selected
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false')
        tab.tabIndex = isSelected ? 0 : -1
        const panel = findPanel(root, tab.getAttribute('aria-controls'), doc)
        if (panel && !isSelected) {
          panel.hidden = true
        }
        if (isSelected) {
          selectedPanel = panel
        }
      }

      if (selectedPanel) {
        selectedPanel.hidden = false
      }

      measure()

      if (focus && typeof selected.focus === 'function') {
        selected.focus()
      }

      if (emit && changed) {
        tablist.dispatchEvent(
          new CustomEvent('mf-glass-change', {
            bubbles: true,
            detail: {
              value: getTabValue(selected),
              tab: selected,
              panel: selectedPanel,
            },
          })
        )
      }
    }

    const resetDrag = () => {
      isDragging = false
      activePointerId = null
      dragOffset = 0
      tablist.classList.remove(DRAGGING_CLASS)
      indicator?.classList.remove(DRAGGING_CLASS)
    }

    const tabAtPoint = (x, y) => {
      if (!doc || typeof doc.elementFromPoint !== 'function') return null
      const hit = doc.elementFromPoint(x, y)
      if (!hit || typeof hit.closest !== 'function') return null
      const tab = hit.closest('button[role="tab"]')
      if (!tab || !tablist.contains(tab) || !tabs.includes(tab) || !isTabEnabled(tab)) return null
      return tab
    }

    const onKeydown = (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        clearSuppressClick()
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      const enabledTabs = tabs.filter(isTabEnabled)
      if (enabledTabs.length === 0) return
      const origin = event.target
      const focusedTab =
        origin && typeof origin.closest === 'function' ? origin.closest('button[role="tab"]') : null
      const currentTab = focusedTab && tabs.includes(focusedTab) ? focusedTab : activeTab
      if (!currentTab || !isTabEnabled(currentTab)) return
      const index = enabledTabs.indexOf(currentTab)
      if (index < 0) return
      event.preventDefault()
      const nextIndex =
        event.key === 'ArrowRight'
          ? (index + 1) % enabledTabs.length
          : (index - 1 + enabledTabs.length) % enabledTabs.length
      syncSelection(enabledTabs[nextIndex], true, true)
    }

    const onPointerDown = (event) => {
      if (event.button !== 0 || isDragging) return
      const origin = event.target
      const startTab =
        origin && typeof origin.closest === 'function' ? origin.closest('button[role="tab"]') : null
      if (startTab && tabs.includes(startTab) && !isTabEnabled(startTab)) return
      dragStartX = event.clientX
      clearSuppressClick()
      isDragging = true
      activePointerId = event.pointerId
      tablist.classList.add(DRAGGING_CLASS)
      indicator?.classList.add(DRAGGING_CLASS)
      try {
        tablist.setPointerCapture?.(event.pointerId)
      } catch {
        return
      }
    }

    const onPointerMove = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return
      if (root.dataset?.quality === 'lite' || prefersReducedMotion()) {
        dragOffset = 0
      } else {
        dragOffset = (event.clientX - dragStartX) * 0.85
      }
      applyTransform()
    }

    const onPointerUp = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return
      const pointerId = activePointerId
      releaseCapture(tablist, pointerId)
      const targetTab = tabAtPoint(event.clientX, event.clientY)
      resetDrag()
      if (targetTab) {
        armSuppressClick()
        syncSelection(targetTab, true, false)
      } else {
        measure()
      }
    }

    const onPointerCancel = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return
      const pointerId = activePointerId
      releaseCapture(tablist, pointerId)
      resetDrag()
      measure()
    }

    const onLostPointerCapture = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return
      resetDrag()
      measure()
    }

    const onPointerLeave = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return
      try {
        if (
          typeof tablist.hasPointerCapture === 'function' &&
          tablist.hasPointerCapture(activePointerId)
        ) {
          return
        }
      } catch {
        resetDrag()
        measure()
        return
      }
      resetDrag()
      measure()
    }

    const onClick = (event) => {
      if (suppressClick && event.isTrusted && event.detail > 0) {
        clearSuppressClick()
        return
      }
      const target = event.target
      const tab = target && typeof target.closest === 'function' ? target.closest('button[role="tab"]') : null
      if (!tab || !tabs.includes(tab) || !isTabEnabled(tab)) return
      syncSelection(tab, true, false)
    }

    tablist.addEventListener('keydown', onKeydown)
    tablist.addEventListener('pointerdown', onPointerDown)
    tablist.addEventListener('pointermove', onPointerMove)
    tablist.addEventListener('pointerup', onPointerUp)
    tablist.addEventListener('pointercancel', onPointerCancel)
    tablist.addEventListener('lostpointercapture', onLostPointerCapture)
    tablist.addEventListener('pointerleave', onPointerLeave)
    tablist.addEventListener('click', onClick)

    if (activeTab) {
      syncSelection(activeTab, false, false)
    } else {
      measure()
    }
    measurers.push(measure)

    teardowns.push(() => {
      clearSuppressClick()
      if (isDragging && activePointerId !== null) {
        releaseCapture(tablist, activePointerId)
      }
      resetDrag()
      tablist.removeEventListener('keydown', onKeydown)
      tablist.removeEventListener('pointerdown', onPointerDown)
      tablist.removeEventListener('pointermove', onPointerMove)
      tablist.removeEventListener('pointerup', onPointerUp)
      tablist.removeEventListener('pointercancel', onPointerCancel)
      tablist.removeEventListener('lostpointercapture', onLostPointerCapture)
      tablist.removeEventListener('pointerleave', onPointerLeave)
      tablist.removeEventListener('click', onClick)
      if (createdIndicator && indicator) {
        indicator.remove()
      }
    })
  }

  let observer = null
  const measureAll = () => {
    if (disposed) return
    for (const fn of measurers) fn()
  }

  if (measurers.length > 0) {
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureAll)
      observer.observe(root)
      for (const tablist of tablists) {
        observer.observe(tablist)
      }
    }
    if (win) {
      win.addEventListener('resize', measureAll)
    }
    if (doc?.fonts?.ready && typeof doc.fonts.ready.then === 'function') {
      void doc.fonts.ready.then(() => {
        if (!disposed) measureAll()
      })
    }
  }

  let removePressListeners = null
  if (win && typeof win.matchMedia === 'function' && win.matchMedia('(hover: none), (pointer: coarse)').matches) {
    let pressed = null
    let pressTimer = 0

    const releasePress = () => {
      if (pressTimer) {
        win.clearTimeout(pressTimer)
        pressTimer = 0
      }
      if (pressed) {
        pressed.classList.remove(PRESSED_CLASS)
        pressed = null
      }
    }

    const onRootPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      const origin = event.target
      if (!origin || typeof origin.closest !== 'function') return
      const target = origin.closest(PRESS_SELECTOR)
      if (!target || !root.contains(target)) return
      if (target.matches(':disabled, [aria-disabled="true"]')) return
      releasePress()
      pressed = target
      void target.offsetWidth
      target.classList.add(PRESSED_CLASS)
      pressTimer = win.setTimeout(releasePress, 420)
    }

    root.addEventListener('pointerdown', onRootPointerDown, { passive: true })
    root.addEventListener('pointercancel', releasePress, { passive: true })

    removePressListeners = () => {
      releasePress()
      root.removeEventListener('pointerdown', onRootPointerDown)
      root.removeEventListener('pointercancel', releasePress)
    }
  }

  const cleanup = () => {
    if (disposed) return
    disposed = true
    if (activeInstances.get(root) === cleanup) {
      activeInstances.delete(root)
    }
    observer?.disconnect()
    observer = null
    if (win && measurers.length > 0) {
      win.removeEventListener('resize', measureAll)
    }
    removePressListeners?.()
    removePressListeners = null
    for (const fn of teardowns) fn()
    teardowns.length = 0
  }

  activeInstances.set(root, cleanup)
  return cleanup
}
