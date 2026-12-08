import { defineAddonSettings, SettingType } from '@pulsesync/addon-sdk'

export const settings = defineAddonSettings([
    {
        title: 'Барабан Якубовича',
        items: {
            playMusic: {
                type: SettingType.BOOLEAN,
                name: 'Звуковое сопровождение',
                description: 'Воспроизводить звук крутящегося барабана. Длительность спина автоматически подстроится под длину аудиофайла.',
                default: true,
            },
            audioFile: {
                type: SettingType.STRING,
                name: 'Кастомный звук',
                description: 'Вставьте прямую ссылку на аудиофайл из myinstants.com. По умолчанию используется классический звук вращения.',
                default: 'https://www.myinstants.com/media/sounds/vrashchaite-baraban-p-ch.mp3',
            },
            spinDuration: {
                type: SettingType.NUMBER,
                name: 'Длительность вращения (сек)',
                description: 'Используется, если звук выключен или ссылка недоступна.',
                min: 1,
                max: 60,
                step: 1,
                default: 5,
            },
        },
    },
])
