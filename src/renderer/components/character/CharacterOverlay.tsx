import {
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceNumber,
  useViewModelInstanceBoolean,
  useViewModelInstanceTrigger,
  Layout,
  Fit,
  Alignment,
} from '@rive-app/react-canvas'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getItemById } from '../../../shared/items'
import type { ItemDef, Rarity, CraftResult } from '../../../shared/types'

const DRAG_THRESHOLD = 5
const MENU_WIDTH = 200
const ITEM_PANEL_INDEX = 1
const CRAFT_PANEL_INDEX = 2

const TYPE_ORDER: Record<string, number> = {
  skin: 0, hat: 1, face: 2, face_skin: 3,
}

const RARITY_ORDER: Record<string, number> = {
  legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4,
}

const RARITY_COLORS: Record<string, string> = {
  legendary: '#FFD700',
  epic: '#A855F7',
  rare: '#3B82F6',
  uncommon: '#22C55E',
  common: '#9CA3AF',
}

async function loadIconDataUri(itemId: string): Promise<string | null> {
  let svg = await window.electronAPI.assets.loadItemIcon(itemId)
  if (!svg) return null
  const vbMatch = svg.match(/viewBox="([^"]*)"/)
  if (vbMatch) {
    const [minX, minY, w, h] = vbMatch[1].split(/\s+/).map(Number)
    if (w !== h) {
      const size = Math.max(w, h)
      const newMinX = minX - (size - w) / 2
      const newMinY = minY - (size - h) / 2
      svg = svg.replace(vbMatch[0], `viewBox="${newMinX} ${newMinY} ${size} ${size}"`)
    }
  }
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

async function loadAllIcons(items: ItemDef[]): Promise<Record<string, string>> {
  const iconMap: Record<string, string> = {}
  await Promise.all(
    items.map(async (item) => {
      const uri = await loadIconDataUri(item.id)
      if (uri) iconMap[item.id] = uri
    })
  )
  return iconMap
}

interface EquippedRiveIds {
  skin: number
  hat: number
  face: number
  face_skin: number
}

function RiveCharacter({ buffer, equippedRiveIds }: { buffer: ArrayBuffer; equippedRiveIds: EquippedRiveIds }) {
  const { rive, RiveComponent } = useRive({
    buffer: buffer as ArrayBuffer,
    autoplay: true,
    artboard: 'CH_Motion',
    stateMachines: 'AI CAT_Motion',
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  })

  const viewModel = useViewModel(rive, { useDefault: true })
  const vmInstance = useViewModelInstance(viewModel, { useDefault: true, rive })
  const { setValue: setSkinId } = useViewModelInstanceNumber('item_skin_id', vmInstance)
  const { setValue: setHatId } = useViewModelInstanceNumber('item_hat_id', vmInstance)
  const { setValue: setFaceId } = useViewModelInstanceNumber('item_face_id', vmInstance)
  const { setValue: setFaceSkinId } = useViewModelInstanceNumber('item_face_skin_id', vmInstance)
  const { trigger: tapLeft } = useViewModelInstanceTrigger('tap_left', vmInstance)
  const { trigger: tapRight } = useViewModelInstanceTrigger('tap_right', vmInstance)

  // Apply all equipped items whenever they change
  useEffect(() => {
    if (!vmInstance) return
    setSkinId(equippedRiveIds.skin)
    setHatId(equippedRiveIds.hat)
    setFaceId(equippedRiveIds.face)
    setFaceSkinId(equippedRiveIds.face_skin)
  }, [vmInstance, equippedRiveIds, setSkinId, setHatId, setFaceId, setFaceSkinId])

  useEffect(() => {
    return window.electronAPI.input.onTap((side) => {
      if (side === 'left') tapLeft()
      else tapRight()
    })
  }, [tapLeft, tapRight])

  const dragRef = useRef({ startX: 0, startY: 0, dragging: false })

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const drag = dragRef.current
    drag.startX = e.screenX
    drag.startY = e.screenY
    drag.dragging = false

    const onMove = (ev: MouseEvent) => {
      const dx = ev.screenX - drag.startX
      const dy = ev.screenY - drag.startY

      if (!drag.dragging && Math.abs(dx) + Math.abs(dy) > DRAG_THRESHOLD) {
        drag.dragging = true
      }

      if (drag.dragging) {
        drag.startX = ev.screenX
        drag.startY = ev.screenY
        window.electronAPI.window.moveBy(dx, dy)
      }
    }

    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [])

  return (
    <div onMouseDown={handleMouseDown} style={{ width: '100%', height: '100%' }}>
      <RiveComponent style={{ width: '100%', height: '100%' }} />
    </div>
  )
}

function ItemPanelOverlay({
  onEquip,
}: {
  onEquip: (slot: keyof EquippedRiveIds, riveId: number) => void
}) {
  const [items, setItems] = useState<ItemDef[]>([])
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [icons, setIcons] = useState<Record<string, string>>({})
  const [equipped, setEquipped] = useState<{ [key: string]: string | null }>({
    skin: null, hat: null, face: null, face_skin: null,
  })

  useEffect(() => {
    window.electronAPI.inventory.getState().then(async (state) => {
      setEquipped({ ...state.equipped })

      // Count quantities per itemId
      const countMap: Record<string, number> = {}
      for (const o of state.owned) {
        countMap[o.itemId] = (countMap[o.itemId] || 0) + 1
      }
      setQuantities(countMap)

      // Deduplicate and filter
      const seen = new Set<string>()
      const resolved = state.owned
        .map((o) => getItemById(o.itemId))
        .filter((def): def is ItemDef => {
          if (!def || def.riveId === 0 || seen.has(def.id)) return false
          seen.add(def.id)
          return true
        })
      resolved.sort((a, b) => {
        const typeA = TYPE_ORDER[a.type] ?? 99
        const typeB = TYPE_ORDER[b.type] ?? 99
        if (typeA !== typeB) return typeA - typeB
        return (RARITY_ORDER[a.rarity] ?? 99) - (RARITY_ORDER[b.rarity] ?? 99)
      })
      setItems(resolved)

      const iconMap = await loadAllIcons(resolved)
      setIcons(iconMap)
    })
  }, [])

  const handleClick = (item: ItemDef) => {
    if (equipped[item.type] === item.id) {
      // Already equipped → unequip
      window.electronAPI.inventory.unequip(item.type)
      setEquipped((prev) => ({ ...prev, [item.type]: null }))
      onEquip(item.type, 0)
    } else {
      // Equip
      window.electronAPI.inventory.equip(item.id)
      setEquipped((prev) => ({ ...prev, [item.type]: item.id }))
      onEquip(item.type, item.riveId)
    }
  }

  return (
    <div style={{
      position: 'absolute',
      top: 543,
      left: 15,
      right: 15,
      bottom: 77,
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 48px)',
      rowGap: 8,
      columnGap: 6,
      padding: 4,
      alignContent: 'start',
      justifyContent: 'center',
      overflow: 'auto',
      pointerEvents: 'auto',
    }}>
      {items.length === 0 && (
        <div style={{
          gridColumn: '1 / -1',
          textAlign: 'center',
          color: '#666',
          fontSize: 11,
          paddingTop: 20,
        }}>
          No items
        </div>
      )}
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => handleClick(item)}
          className="item-icon-cell"
          style={{
            width: 44,
            height: 44,
            cursor: 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderRadius: 12,
            boxShadow: equipped[item.type] === item.id ? '0 0 0 3px #F7B0AF' : 'none',
            position: 'relative',
          }}
        >
          {icons[item.id] ? (
            <img
              src={icons[item.id]}
              alt={item.name}
              style={{ width: 44, height: 44, objectFit: 'contain' }}
              draggable={false}
            />
          ) : (
            <span style={{ fontSize: 9, color: '#fff' }}>{item.name}</span>
          )}
          {(quantities[item.id] ?? 0) >= 2 && (
            <span style={{
              position: 'absolute',
              bottom: 1,
              right: 1,
              minWidth: 14,
              height: 14,
              borderRadius: 7,
              background: '#F7B0AF',
              color: '#fff',
              fontSize: 9,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 3px',
              lineHeight: 1,
            }}>
              {quantities[item.id]}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function CraftOverlay() {
  const [items, setItems] = useState<ItemDef[]>([])
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [icons, setIcons] = useState<Record<string, string>>({})
  const [equipped, setEquipped] = useState<{ [key: string]: string | null }>({
    skin: null, hat: null, face: null, face_skin: null,
  })
  const [slots, setSlots] = useState<(ItemDef | null)[]>(Array(9).fill(null))
  const [lockedRarity, setLockedRarity] = useState<Rarity | null>(null)
  const [craftResult, setCraftResult] = useState<CraftResult | null>(null)

  const loadInventory = useCallback(async () => {
    const state = await window.electronAPI.inventory.getState()
    setEquipped({ ...state.equipped })

    const countMap: Record<string, number> = {}
    for (const o of state.owned) {
      countMap[o.itemId] = (countMap[o.itemId] || 0) + 1
    }
    setQuantities(countMap)

    const seen = new Set<string>()
    const resolved = state.owned
      .map((o) => getItemById(o.itemId))
      .filter((def): def is ItemDef => {
        if (!def || def.riveId === 0 || seen.has(def.id)) return false
        seen.add(def.id)
        return true
      })
    resolved.sort((a, b) => {
      const typeA = TYPE_ORDER[a.type] ?? 99
      const typeB = TYPE_ORDER[b.type] ?? 99
      if (typeA !== typeB) return typeA - typeB
      return (RARITY_ORDER[a.rarity] ?? 99) - (RARITY_ORDER[b.rarity] ?? 99)
    })
    setItems(resolved)

    const iconMap = await loadAllIcons(resolved)
    setIcons(iconMap)
  }, [])

  useEffect(() => { loadInventory() }, [loadInventory])

  const getAvailableCount = useCallback((itemId: string) => {
    const total = quantities[itemId] ?? 0
    const isEquipped = Object.values(equipped).includes(itemId) ? 1 : 0
    const inSlots = slots.filter(s => s?.id === itemId).length
    return total - isEquipped - inSlots
  }, [quantities, equipped, slots])

  const handleAddToSlot = useCallback((item: ItemDef) => {
    if (lockedRarity && item.rarity !== lockedRarity) return
    if (getAvailableCount(item.id) <= 0) return

    setSlots(prev => {
      const emptyIdx = prev.findIndex(s => s === null)
      if (emptyIdx === -1) return prev
      const next = [...prev]
      next[emptyIdx] = item
      return next
    })

    if (!lockedRarity) setLockedRarity(item.rarity)
  }, [lockedRarity, getAvailableCount])

  const handleRemoveFromSlot = useCallback((index: number) => {
    setSlots(prev => {
      const next = [...prev]
      next[index] = null
      if (next.every(s => s === null)) setLockedRarity(null)
      return next
    })
  }, [])

  const filledCount = slots.filter(s => s !== null).length
  const canCraft = filledCount === 9

  const handleCraft = useCallback(async () => {
    if (!canCraft || !lockedRarity) return
    const result = await window.electronAPI.inventory.craft(lockedRarity)
    if (result) {
      // Load icon for new item if not yet loaded
      if (!icons[result.newItem.id]) {
        const uri = await loadIconDataUri(result.newItem.id)
        if (uri) setIcons(prev => ({ ...prev, [result.newItem.id]: uri }))
      }
      setCraftResult(result)
      setSlots(Array(9).fill(null))
      setLockedRarity(null)
      await loadInventory()
    }
  }, [canCraft, lockedRarity, icons, loadInventory])

  return (
    <>
      {/* Craft slots (3x3 grid) - upper area */}
      <div style={{
        position: 'absolute',
        top: 321,
        left: 15,
        right: 15,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'auto',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 48px)',
          rowGap: 8,
          columnGap: 6,
        }}>
          {slots.map((slot, i) => (
            <div
              key={i}
              onClick={() => slot && handleRemoveFromSlot(i)}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                border: `2px dashed ${slot ? RARITY_COLORS[slot.rarity] : '#555'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'default',
                background: slot ? 'rgba(255,255,255,0.05)' : 'transparent',
              }}
            >
              {slot && icons[slot.id] && (
                <img
                  src={icons[slot.id]}
                  alt={slot.name}
                  style={{ width: 36, height: 36, objectFit: 'contain' }}
                  draggable={false}
                />
              )}
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 6 }}>
          {lockedRarity && (
            <div style={{
              fontSize: 10,
              color: RARITY_COLORS[lockedRarity],
            }}>
              {lockedRarity.toUpperCase()} {filledCount}/9
            </div>
          )}
          {canCraft && (
            <button
              onClick={handleCraft}
              style={{
                marginTop: 4,
                background: '#F7B0AF',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '4px 16px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'default',
              }}
            >
              Craft
            </button>
          )}
        </div>
      </div>

      {/* Item selection list - lower area */}
      <div style={{
        position: 'absolute',
        top: 543,
        left: 15,
        right: 15,
        bottom: 77,
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 48px)',
        rowGap: 8,
        columnGap: 6,
        padding: 4,
        alignContent: 'start',
        justifyContent: 'center',
        overflow: 'auto',
        pointerEvents: 'auto',
      }}>
        {items.map((item) => {
          const isDimmed = lockedRarity !== null && item.rarity !== lockedRarity
          const available = getAvailableCount(item.id)
          const isDisabled = isDimmed || available <= 0

          return (
            <div
              key={item.id}
              onClick={() => !isDisabled && handleAddToSlot(item)}
              style={{
                width: 44,
                height: 44,
                cursor: 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                borderRadius: 12,
                opacity: isDisabled ? 0.3 : 1,
                position: 'relative',
              }}
            >
              {icons[item.id] ? (
                <img
                  src={icons[item.id]}
                  alt={item.name}
                  style={{ width: 44, height: 44, objectFit: 'contain' }}
                  draggable={false}
                />
              ) : (
                <span style={{ fontSize: 9, color: '#fff' }}>{item.name}</span>
              )}
              {!isDimmed && available > 0 && (
                <span style={{
                  position: 'absolute',
                  bottom: 1,
                  right: 1,
                  minWidth: 14,
                  height: 14,
                  borderRadius: 7,
                  background: '#F7B0AF',
                  color: '#fff',
                  fontSize: 9,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 3px',
                  lineHeight: 1,
                }}>
                  {available}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Craft result overlay */}
      {craftResult && (
        <div
          onClick={() => setCraftResult(null)}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'auto',
            zIndex: 10,
          }}
        >
          <div style={{
            fontSize: 12,
            color: RARITY_COLORS[craftResult.newItem.rarity],
            fontWeight: 700,
            marginBottom: 8,
          }}>
            {craftResult.newItem.rarity.toUpperCase()}
          </div>
          {icons[craftResult.newItem.id] ? (
            <img
              src={icons[craftResult.newItem.id]}
              alt={craftResult.newItem.name}
              style={{ width: 64, height: 64, objectFit: 'contain' }}
              draggable={false}
            />
          ) : (
            <div style={{ width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11 }}>
              {craftResult.newItem.name}
            </div>
          )}
          <div style={{ fontSize: 11, color: '#fff', marginTop: 8 }}>
            {craftResult.newItem.name}
          </div>
          <div style={{ fontSize: 9, color: '#888', marginTop: 4 }}>
            Tap to close
          </div>
        </div>
      )}
    </>
  )
}

function RiveMenu({
  buffer,
  onMenuOpen,
  onMenuClose,
  onSlotChange,
}: {
  buffer: ArrayBuffer
  onMenuOpen: () => void
  onMenuClose: () => void
  onSlotChange: (slot: keyof EquippedRiveIds, riveId: number) => void
}) {
  const { rive, RiveComponent } = useRive({
    buffer: buffer as ArrayBuffer,
    autoplay: true,
    stateMachines: 'UI Motion',
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.BottomCenter,
    }),
  })

  const viewModel = useViewModel(rive, { useDefault: true })
  const vmInstance = useViewModelInstance(viewModel, { useDefault: true, rive })

  const { value: isOpen, setValue: setIsOpen } = useViewModelInstanceBoolean('is_open', vmInstance)
  const { value: menuIndex, setValue: setMenuIndex } = useViewModelInstanceNumber('menu_Index', vmInstance)
  const { value: selectedSkinId } = useViewModelInstanceNumber('selected_skin_id', vmInstance)
  const { value: selectedHatId } = useViewModelInstanceNumber('selected_hat_id', vmInstance)
  const { value: selectedFaceId } = useViewModelInstanceNumber('selected_face_id', vmInstance)
  const { value: selectedFaceSkinId } = useViewModelInstanceNumber('selected_face_skin_id', vmInstance)

  // Bridge: menu selected_*_id → character item_*_id (per slot)
  const prevSkinId = useRef<number | null>(null)
  const prevHatId = useRef<number | null>(null)
  const prevFaceId = useRef<number | null>(null)
  const prevFaceSkinId = useRef<number | null>(null)

  useEffect(() => {
    if (selectedSkinId !== null && selectedSkinId !== prevSkinId.current) {
      prevSkinId.current = selectedSkinId
      onSlotChange('skin', selectedSkinId)
    }
  }, [selectedSkinId, onSlotChange])

  useEffect(() => {
    if (selectedHatId !== null && selectedHatId !== prevHatId.current) {
      prevHatId.current = selectedHatId
      onSlotChange('hat', selectedHatId)
    }
  }, [selectedHatId, onSlotChange])

  useEffect(() => {
    if (selectedFaceId !== null && selectedFaceId !== prevFaceId.current) {
      prevFaceId.current = selectedFaceId
      onSlotChange('face', selectedFaceId)
    }
  }, [selectedFaceId, onSlotChange])

  useEffect(() => {
    if (selectedFaceSkinId !== null && selectedFaceSkinId !== prevFaceSkinId.current) {
      prevFaceSkinId.current = selectedFaceSkinId
      onSlotChange('face_skin', selectedFaceSkinId)
    }
  }, [selectedFaceSkinId, onSlotChange])

  // Track is_open changes to trigger window expand/collapse
  const prevIsOpen = useRef<boolean | null>(null)
  const [menuJustOpened, setMenuJustOpened] = useState(false)
  useEffect(() => {
    if (isOpen === null || isOpen === prevIsOpen.current) return
    prevIsOpen.current = isOpen
    if (isOpen) {
      // Suppress panels during open transition
      setMenuIndex(0)
      setMenuJustOpened(true)
      setTimeout(() => {
        setMenuIndex(0)
        setMenuJustOpened(false)
      }, 700)
      onMenuOpen()
    } else {
      // Reset menuIndex repeatedly on close to override Rive's close animation
      setMenuIndex(0)
      setTimeout(() => setMenuIndex(0), 50)
      setTimeout(() => setMenuIndex(0), 150)
      setTimeout(() => setMenuIndex(0), 300)
      onMenuClose()
    }
  }, [isOpen, onMenuOpen, onMenuClose])

  const closeMenu = useCallback(() => {
    setMenuIndex(0)
    setIsOpen(false)
    setTimeout(() => setMenuIndex(0), 50)
    setTimeout(() => setMenuIndex(0), 150)
  }, [setIsOpen, setMenuIndex])

  // --- Fix 2: Close on click outside + window blur (via IPC) ---
  const canvasRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isOpen) return
    const handleDocClick = (e: MouseEvent) => {
      if (canvasRef.current?.contains(e.target as Node)) return
      closeMenu()
    }
    const id = requestAnimationFrame(() => {
      document.addEventListener('mousedown', handleDocClick)
    })
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('mousedown', handleDocClick)
    }
  }, [isOpen, closeMenu])

  // Window blur via main-process IPC (reliable for other app clicks)
  useEffect(() => {
    if (!isOpen) return
    return window.electronAPI.window.onBlur(() => closeMenu())
  }, [isOpen, closeMenu])

  // Delay item overlay to let Rive panel animation play first
  // Also suppress if menu just opened (Rive sometimes auto-sets menuIndex to 1)
  const [showItemOverlay, setShowItemOverlay] = useState(false)
  useEffect(() => {
    if (isOpen && menuIndex === ITEM_PANEL_INDEX && !menuJustOpened) {
      const timer = setTimeout(() => setShowItemOverlay(true), 600)
      return () => clearTimeout(timer)
    }
    setShowItemOverlay(false)
  }, [isOpen, menuIndex, menuJustOpened])

  // Delay craft overlay similarly
  const [showCraftOverlay, setShowCraftOverlay] = useState(false)
  useEffect(() => {
    if (isOpen && menuIndex === CRAFT_PANEL_INDEX && !menuJustOpened) {
      const timer = setTimeout(() => setShowCraftOverlay(true), 600)
      return () => clearTimeout(timer)
    }
    setShowCraftOverlay(false)
  }, [isOpen, menuIndex, menuJustOpened])

  return (
    <div ref={canvasRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <RiveComponent style={{ width: '100%', height: '100%' }} />
      {showItemOverlay && (
        <ItemPanelOverlay onEquip={onSlotChange} />
      )}
      {showCraftOverlay && (
        <CraftOverlay />
      )}
    </div>
  )
}

const DEFAULT_RIVE_IDS: EquippedRiveIds = { skin: 0, hat: 0, face: 0, face_skin: 0 }

export function CharacterOverlay() {
  const [charBuffer, setCharBuffer] = useState<ArrayBuffer | null>(null)
  const [menuBuffer, setMenuBuffer] = useState<ArrayBuffer | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [equippedRiveIds, setEquippedRiveIds] = useState<EquippedRiveIds>(DEFAULT_RIVE_IDS)

  useEffect(() => {
    // Load Rive assets + equipped items from inventory in parallel
    Promise.all([
      window.electronAPI.assets.loadRive('agentbongo_ch.riv'),
      window.electronAPI.assets.loadRive('agentbongo_ui_v0.1.riv'),
      window.electronAPI.inventory.getEquipped(),
    ])
      .then(([charBuf, menuBuf, equipped]) => {
        if (charBuf) setCharBuffer(charBuf)
        else setLoadError(true)
        if (menuBuf) setMenuBuffer(menuBuf)

        // Resolve equipped item IDs → Rive DataBinding numbers
        if (equipped) {
          const riveIds = { ...DEFAULT_RIVE_IDS }
          for (const slot of ['skin', 'hat', 'face', 'face_skin'] as const) {
            const itemId = equipped[slot]
            if (itemId) {
              const def = getItemById(itemId)
              if (def) riveIds[slot] = def.riveId
            }
          }
          setEquippedRiveIds(riveIds)
        }
      })
      .catch(() => setLoadError(true))
  }, [])

  const handleMenuOpen = useCallback(() => {
    window.electronAPI.window.expandMenu(0)
    setMenuOpen(true)
  }, [])

  // Menu selection bridge (per slot)
  const handleSlotChange = useCallback((slot: keyof EquippedRiveIds, riveId: number) => {
    setEquippedRiveIds((prev) => ({ ...prev, [slot]: riveId }))
  }, [])

  const handleMenuClose = useCallback(() => {
    // Delay shrink until Rive close animation finishes
    setTimeout(() => {
      setMenuOpen(false)
      window.electronAPI.window.collapseMenu()
    }, 350)
  }, [])

  const [charHover, setCharHover] = useState(false)

  // Toggle click-through: ignore mouse on transparent areas, accept on opaque elements
  const handleMouseEnterInteractive = useCallback(() => {
    window.electronAPI.window.setIgnoreMouse(false)
  }, [])
  const handleMouseLeaveInteractive = useCallback(() => {
    window.electronAPI.window.setIgnoreMouse(true)
  }, [])

  return (
    <div className="w-full h-full flex flex-col items-center justify-end">
      {/* Wrapper for hover detection: covers both menu and character */}
      <div
        onMouseEnter={() => { setCharHover(true); handleMouseEnterInteractive() }}
        onMouseLeave={() => { setCharHover(false); handleMouseLeaveInteractive() }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
      {/* Menu area: clipped to show only button when closed, full when open */}
      {menuBuffer && (
        <div style={{
          width: MENU_WIDTH,
          height: menuOpen ? 800 : 90,
          overflow: 'hidden',
          position: 'relative',
          marginLeft: -20,
          zIndex: menuOpen ? 2 : undefined,
          opacity: menuOpen || charHover ? 1 : 0,
          transition: 'opacity 0.2s ease',
          pointerEvents: menuOpen || charHover ? 'auto' : 'none',
        }}>
          <div style={{
            width: MENU_WIDTH,
            height: 800,
            position: 'absolute',
            bottom: 0,
          }}>
            <RiveMenu
              buffer={menuBuffer}
              onMenuOpen={handleMenuOpen}
              onMenuClose={handleMenuClose}
              onSlotChange={handleSlotChange}
            />
          </div>
        </div>
      )}

      {/* Character area */}
      <div
        className="w-[180px] h-[180px] flex-shrink-0"
        style={{ marginTop: -90 }}
      >
        {charBuffer ? (
          <RiveCharacter buffer={charBuffer} equippedRiveIds={equippedRiveIds} />
        ) : loadError ? (
          <div className="w-full h-full flex items-center justify-center text-6xl select-none">
            🐱
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-white">
            Loading...
          </div>
        )}
      </div>
      </div>
    </div>
  )
}
