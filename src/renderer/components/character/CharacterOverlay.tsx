import {
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceNumber,
  useViewModelInstanceTrigger,
  Layout,
  Fit,
  Alignment,
} from '@rive-app/react-canvas'
import { useCallback, useEffect, useRef, useState } from 'react'

const DRAG_THRESHOLD = 5

function RiveCharacter({ buffer }: { buffer: ArrayBuffer }) {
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
  const { setValue: setFaceId } = useViewModelInstanceNumber('item_face_id', vmInstance)
  const { trigger: tapLeft } = useViewModelInstanceTrigger('tap_left', vmInstance)
  const { trigger: tapRight } = useViewModelInstanceTrigger('tap_right', vmInstance)

  useEffect(() => {
    if (vmInstance) {
      setFaceId(0)
    }
  }, [vmInstance])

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
    <div onMouseDown={handleMouseDown} style={{ width: '100%', height: '100%', cursor: 'grab' }}>
      <RiveComponent style={{ width: '100%', height: '100%' }} />
    </div>
  )
}

export function CharacterOverlay() {
  const [riveBuffer, setRiveBuffer] = useState<ArrayBuffer | null>(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    window.electronAPI.assets
      .loadRive('agentbongo_ch.riv')
      .then((buf) => {
        if (buf) setRiveBuffer(buf)
        else setLoadError(true)
      })
      .catch(() => setLoadError(true))
  }, [])

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-[180px] h-[180px]">
        {riveBuffer ? (
          <RiveCharacter buffer={riveBuffer} />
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
  )
}
