import { assets } from '@pulsesync/addon-sdk'

import { settings } from '@/settings'

import { isOnVibePage } from './isVibePage'

let audioElement: HTMLAudioElement | null = null
let audioUnlocked = false

export function setAudioUnlocked(value: boolean): void {
    audioUnlocked = value
}

export function playSpinSound(): HTMLAudioElement | null {
    if (!audioUnlocked || !isOnVibePage()) return null

    if (!audioElement) {
        audioElement = new Audio()
        audioElement.preload = 'auto'
    }

    const customSrc = settings.store.audioFile.trim()
    const targetSrc = customSrc || assets.url('Assets/spin.mp3')

    if (audioElement.src !== targetSrc) {
        audioElement.src = targetSrc
        audioElement.load()
    }

    audioElement.currentTime = 0
    audioElement.play().catch(() => {})
    return audioElement
}

export function stopSpinSound(): void {
    if (audioElement) {
        audioElement.pause()
        audioElement.currentTime = 0
    }
}

export function removeSpinSound(): void {
    stopSpinSound()
    if (audioElement) {
        audioElement.src = ''
        audioElement = null
    }
}
