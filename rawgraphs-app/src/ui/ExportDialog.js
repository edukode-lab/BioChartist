import React, { useEffect, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { withEmbeddedFonts } from '../biochartist/embedFonts'
import { askFile } from './saveFile'

function download(url, name) {
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export function downloadText(text, name, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  download(url, name)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function svgSize(svg) {
  const vb = svg.viewBox && svg.viewBox.baseVal
  return {
    w: parseFloat(svg.getAttribute('width')) || (vb && vb.width) || svg.clientWidth,
    h: parseFloat(svg.getAttribute('height')) || (vb && vb.height) || svg.clientHeight,
  }
}

// the figure as a file of the chosen format, written where the person asked
async function exportSvg(svg, format, scale, target) {
  const source = new XMLSerializer().serializeToString(await withEmbeddedFonts(svg))
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
  if (format === 'svg') return target.write(svgBlob)
  const svgUrl = URL.createObjectURL(svgBlob)
  const { w, h } = svgSize(svg)
  const img = new Image()
  await new Promise((resolve, reject) => {
    img.onload = resolve
    img.onerror = reject
    img.src = svgUrl
  })
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')
  if (format === 'jpg') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  URL.revokeObjectURL(svgUrl)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95))
  return target.write(blob)
}

const FORMATS = {
  png: { ext: '.png', mime: 'image/png', description: 'PNG' },
  jpg: { ext: '.jpg', mime: 'image/jpeg', description: 'JPEG' },
  svg: { ext: '.svg', mime: 'image/svg+xml', description: 'SVG' },
}

export default function ExportDialog({ svg, defaultName, onClose }) {
  const t = useT()
  const [format, setFormat] = useState('png')
  const [scale, setScale] = useState(2)
  const [name, setName] = useState(defaultName)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!svg) return null
  const { w, h } = svgSize(svg)
  const factor = format === 'svg' ? 1 : scale

  return (
    // closes only when the press starts outside (not when selecting the file name)
    <div className={S.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={S.dialog} role="dialog" aria-modal="true" aria-label={t('export.title')}>
        <h2 className={S.h1} style={{ fontSize: 20, marginTop: 0 }}>
          {t('export.title')}
        </h2>

        <span className={S.label}>{t('export.format')}</span>
        {['png', 'svg', 'jpg'].map((f) => (
          <label key={f} className={`${S.radio} ${format === f ? S.radioOn : ''}`}>
            <input type="radio" name="format" checked={format === f} onChange={() => setFormat(f)} />
            {t('export.' + f)}
          </label>
        ))}

        {format !== 'svg' && (
          <>
            <span className={S.label}>{t('export.scale')}</span>
            <div className={S.segmented}>
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${S.chip} ${scale === s ? S.chipOn : ''}`}
                  onClick={() => setScale(s)}
                >
                  {t('export.scale' + s)}
                </button>
              ))}
            </div>
          </>
        )}

        <label className={S.label} htmlFor="ig-export-name">
          {t('export.filename')}
        </label>
        <input
          id="ig-export-name"
          className={S.input}
          style={{ width: '100%' }}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <p className={S.small} style={{ marginTop: 8 }}>
          {t('export.final', { w: Math.round(w * factor), h: Math.round(h * factor) })} · {t('export.project')}
        </p>

        <div className={S.dialogFoot}>
          <button type="button" className={S.btn} onClick={onClose}>
            {t('export.cancel')}
          </button>
          <button
            type="button"
            className={`${S.btn} ${S.primary}`}
            onClick={async () => {
              const base = (name || 'chart').trim()
              // the dialog asks where first (it needs the click); cancelling keeps this window open
              const target = await askFile({ name: base + FORMATS[format].ext, ...FORMATS[format] })
              if (!target) return
              try {
                await exportSvg(svg, format, scale, target)
              } catch (e) {
                window.alert(String((e && e.message) || e))
                return
              }
              onClose()
            }}
          >
            {t('export.download')}
          </button>
        </div>
      </div>
    </div>
  )
}
