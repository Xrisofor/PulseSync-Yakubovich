import type { AddonApi } from '@pulsesync/addon-sdk'

import { settings } from '@/settings'

import { isOnVibePage } from './isVibePage'
import { playSpinSound, stopSpinSound } from './playsound'

let isSpinning = false

function waitForAudioDuration(audio: HTMLAudioElement, fallbackMs: number, signal: AbortSignal): Promise<number> {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
        return Promise.resolve(audio.duration * 1000)
    }

    return new Promise(resolve => {
        let settled = false

        const cleanup = () => {
            audio.removeEventListener('loadedmetadata', onLoaded)
            audio.removeEventListener('error', onFallback)
            signal.removeEventListener('abort', onFallback)
            clearTimeout(timer)
        }

        const finish = (ms: number) => {
            if (settled) return
            settled = true
            cleanup()
            resolve(ms)
        }

        const onLoaded = () => {
            const ms = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : fallbackMs
            finish(ms)
        }

        const onFallback = () => finish(fallbackMs)

        const timer = setTimeout(onFallback, 5000)
        audio.addEventListener('loadedmetadata', onLoaded, { once: true })
        audio.addEventListener('error', onFallback, { once: true })
        signal.addEventListener('abort', onFallback, { once: true })
    })
}

export async function swiperSpin(api: AddonApi): Promise<void> {
    if (isSpinning || api.signal.aborted) return

    const swiper = document.querySelector<HTMLElement>('.swiper')
    if (!swiper) return

    const { playMusic, spinDuration } = settings.store

    try {
        const snapshot = await api.player.getSnapshot()
        if (snapshot?.isPlaying && playMusic) {
            await api.client.togglePlayPause()
        }
    } catch (error) {
        api.logger.warn('Failed to pause player before spin', error)
    }

    if (api.signal.aborted) return

    isSpinning = true
    const onAbort = () => {
        isSpinning = false
        stopSpinSound()
    }
    api.signal.addEventListener('abort', onAbort, { once: true })

    let duration = spinDuration * 1000

    if (playMusic) {
        const audio = playSpinSound()
        if (audio) {
            duration = await waitForAudioDuration(audio, duration, api.signal)
        }
    }

    if (api.signal.aborted || !isOnVibePage()) {
        isSpinning = false
        stopSpinSound()
        return
    }

    const startTime = performance.now()
    let velocity = 0
    const maxVelocity = 150

    function finish() {
        api.signal.removeEventListener('abort', onAbort)
        isSpinning = false
        const activeSlide = document.querySelector<HTMLElement>('.swiper-slide-active')
        if (!activeSlide) return

        const playBtn = activeSlide.querySelector<HTMLElement>('[data-test-id="PLAY_BUTTON"]')
        const cardBtn = activeSlide.querySelector<HTMLElement>('[role="button"]')

        if (playBtn) {
            playBtn.click()
        } else if (cardBtn) {
            cardBtn.click()
        }
    }

    function step(currentTime: number) {
        if (api.signal.aborted || !isOnVibePage()) {
            isSpinning = false
            stopSpinSound()
            return
        }

        const elapsed = currentTime - startTime
        const remaining = duration - elapsed

        if (remaining > 0) {
            if (elapsed < 500) {
                velocity += 5
            } else if (remaining < 1500) {
                velocity *= 0.96
            } else {
                velocity = maxVelocity
            }

            if (velocity < 1) velocity = 1

            swiper?.dispatchEvent(
                new WheelEvent('wheel', {
                    deltaY: velocity,
                    bubbles: true,
                }),
            )

            requestAnimationFrame(step)
        } else {
            finish()
        }
    }

    requestAnimationFrame(step)
}
