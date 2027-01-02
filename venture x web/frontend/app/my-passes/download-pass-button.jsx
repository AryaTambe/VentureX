'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'

const PASS_URL = '/api/passes/entry-pass'
const PASS_WIDTH = 1000
const PASS_HEIGHT = 600

/** Draws the SVG pass to a PNG, because many phone galleries cannot open SVG files. */
async function toPng(svgBlob) {
  const svgUrl = URL.createObjectURL(svgBlob)
  try {
    const image = new Image(PASS_WIDTH, PASS_HEIGHT)
    image.src = svgUrl
    await image.decode()

    const canvas = document.createElement('canvas')
    canvas.width = PASS_WIDTH * 2
    canvas.height = PASS_HEIGHT * 2
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}

function save(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export default function DownloadPassButton() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const download = async () => {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch(PASS_URL, { cache: 'no-store' })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        setError(result?.error || 'Could not load your entry pass. Please try again.')
        return
      }
      const svg = await response.blob()
      const png = await toPng(svg).catch(() => null)
      if (png) save(png, 'venturex-entry-pass.png')
      else save(svg, 'venturex-entry-pass.svg')
    } catch {
      setError('Could not reach the server. Check your internet and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={download}
        disabled={isLoading}
        className="cyber-chamfer-sm inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 border border-brand-crimson/70 bg-brand-crimson px-6 py-2.5 font-tech text-xs font-bold tracking-[0.16em] text-white uppercase transition hover:bg-brand-signal disabled:cursor-wait disabled:opacity-60"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        {isLoading ? 'Preparing pass…' : 'Download entry pass'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-brand-soft">
          {error}
        </p>
      )}
    </div>
  )
}
