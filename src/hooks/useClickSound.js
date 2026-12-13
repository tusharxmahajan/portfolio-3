import { useEffect } from 'react'
import clickUrl from '../assets/sounds/click.mp3'

const VOLUME = 1

// A finger that moves further than this is scrolling or swiping, not tapping.
const TAP_SLOP = 10

// Below this the recording counts as silent: what comes before the click itself is skipped.
const SILENCE = 0.002

// The browser may take a moment to let sound through; a click that would be later than this
// (ms) is left out.
const TOO_LATE = 200

async function loadClick() {
  const file = await (await fetch(clickUrl)).arrayBuffer()
  // (An offline context decodes without waiting for a first click, as a real one would.)
  const buffer = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(file)
  const first = buffer.getChannelData(0).findIndex((v) => Math.abs(v) > SILENCE)
  return { buffer, from: Math.max(0, first) / buffer.sampleRate }
}

/**
 * A soft click with every click on the page: as the mouse is pressed, as a finger is lifted
 * (so not when it scrolls or swipes), and when a button or link is used from the keyboard.
 */
export function useClickSound() {
  useEffect(() => {
    let click = null
    let context = null
    let tap = null

    loadClick()
      .then((loaded) => (click = loaded))
      .catch(() => {}) // no sound, then

    const start = () => {
      const source = new AudioBufferSourceNode(context, { buffer: click.buffer })
      source.connect(new GainNode(context, { gain: VOLUME })).connect(context.destination)
      source.start(0, click.from)
    }

    const play = () => {
      if (!click) return
      context ??= new AudioContext({ latencyHint: 'interactive' })
      if (context.state === 'running') {
        start()
        return
      }
      const asked = performance.now()
      context.resume().then(
        () => performance.now() - asked < TOO_LATE && start(),
        () => {},
      )
    }

    const onDown = (e) => {
      tap = null
      if (!e.isPrimary || e.button !== 0) return
      if (e.pointerType === 'mouse') play()
      else tap = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e) => {
      if (tap && e.isPrimary && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < TAP_SLOP) play()
      tap = null
    }
    const onCancel = () => (tap = null)
    const onClick = (e) => {
      if (e.isTrusted && e.detail === 0) play() // Enter or Space, or a screen reader
    }

    const options = { capture: true, passive: true }
    window.addEventListener('pointerdown', onDown, options)
    window.addEventListener('pointerup', onUp, options)
    window.addEventListener('pointercancel', onCancel, options)
    window.addEventListener('click', onClick, options)
    return () => {
      window.removeEventListener('pointerdown', onDown, options)
      window.removeEventListener('pointerup', onUp, options)
      window.removeEventListener('pointercancel', onCancel, options)
      window.removeEventListener('click', onClick, options)
      context?.close()
    }
  }, [])
}
