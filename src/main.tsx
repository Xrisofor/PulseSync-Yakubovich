import { IconButton, Tooltip, defineAddon, useRoute, type AddonApi } from '@pulsesync/addon-sdk'

import addonConfig from '../addon.config.mjs'
import { settings } from './settings'
import { isOnVibePage } from './yakubovich/isVibePage'
import { removeSpinSound, setAudioUnlocked, stopSpinSound } from './yakubovich/playsound'
import { swiperSpin } from './yakubovich/swiperspin'

function SpinButton({ api }: { api: AddonApi }) {
    useRoute()

    if (!isOnVibePage()) return null

    return (
        <Tooltip content="Крутить барабан">
            <IconButton
                icon="reset"
                label="Крутить барабан"
                variant="text"
                onClick={() => {
                    setAudioUnlocked(true)
                    return swiperSpin(api)
                }}
            />
        </Tooltip>
    )
}

export default defineAddon({
    id: addonConfig.id,
    name: addonConfig.name,
    settings,
    slots: {
        playerBarButton: SpinButton,
    },
    mounts: [
        {
            target: { selector: '.VibePlayerControls_root__qr97B' },
            component: SpinButton,
        },
    ],
    start(api: AddonApi) {
        ;(window as Window & { yakubovich?: unknown }).yakubovich = {
            spin: () => swiperSpin(api),
            getConfig: () => ({ ...settings.store }),
        }

        api.listen(
            document,
            'click',
            () => {
                setAudioUnlocked(true)
            },
            { once: true },
        )

        const unsubscribeRoute = api.router.onChange(() => {
            if (!isOnVibePage()) {
                stopSpinSound()
            }
        })

        return () => {
            unsubscribeRoute()
            removeSpinSound()
            delete (window as Window & { yakubovich?: unknown }).yakubovich
        }
    },
})
