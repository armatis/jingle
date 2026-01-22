'use client'

import React, { useRef, useEffect } from 'react'
import type { AlphaTabApi } from '@coderline/alphatab'

export default function AlphaTab() {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        let api: AlphaTabApi | null = null

        const loadAlphaTab = async () => {
            if (!containerRef.current) return

            // Dynamic import to avoid SSR issues
            const { AlphaTabApi } = await import('@coderline/alphatab')

            const settings = {
                core: {
                    fontDirectory: '/alphatab/font/',
                    engineUrl: '/alphatab/alphaTab.worklet.mjs',
                },
                file: 'https://www.alphatab.net/files/canon.gp', // Default demo file
                player: {
                    enablePlayer: true,
                    soundFont: '/alphatab/soundfont/sonivox.sf2',
                    scrollElement: containerRef.current
                }
            }

            api = new AlphaTabApi(containerRef.current, settings)
        }

        loadAlphaTab()

        return () => {
            if (api) {
                api.destroy()
            }
        }
    }, [])

    return (
        <div
            ref={containerRef}
            className="w-full h-full min-h-[500px] bg-white rounded-lg overflow-hidden text-black"
        />
    )
}
