import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../igraphs/i18n'
import { renderChart } from '../igraphs/render'
import { missingDimensions } from '../igraphs/autoMap'
import { dimensionName } from '../igraphs/dimensionHelp'

// The chart is drawn at its real size and scaled down with a CSS transform to
// fit the pane, so the exported SVG is never touched.
const PAPER_PAD = 12

export function Canvas({ chart, data, mapping, visualOptions, style, onRendered }) {
  const t = useT()
  const lang = useLang()
  const ref = useRef(null)
  const area = useRef(null)
  const [error, setError] = useState(null)
  const [svgSize, setSvgSize] = useState(null)
  const [box, setBox] = useState(null)
  const [fit, setFit] = useState(true)
  const [palette, setPalette] = useState(null)
  const missing = missingDimensions(chart, mapping)

  useEffect(() => {
    if (missing.length) {
      onRendered(null)
      return undefined
    }
    const id = setTimeout(() => {
      const node = ref.current
      if (!node) return
      const result = renderChart(node, { chart, data, mapping, visualOptions, style })
      const svg = node.querySelector('svg')
      let size = null
      if (svg) {
        const w = parseFloat(svg.getAttribute('width'))
        const h = parseFloat(svg.getAttribute('height'))
        if (w && h) {
          if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
          size = { w, h }
        }
      }
      setSvgSize(size)
      setError(result.error)
      setPalette(result.palette)
      onRendered(result.error ? null : result)
    }, 120)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, data, mapping, visualOptions, style, missing.length])

  useEffect(() => {
    const el = area.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const hidden = missing.length || error
  let scale = 1
  if (fit && svgSize && box) {
    const pad = 2 * (PAPER_PAD + 20)
    scale = Math.min(1, (box.w - pad) / svgSize.w, (box.h - pad - 30) / svgSize.h)
    scale = Math.max(0.1, scale)
  }

  return (
    <div ref={area} className={`${S.canvasArea} ${S.canvasFit}`}>
      {svgSize && !hidden && (
        <div className={S.zoomBar}>
          <button type="button" className={`${S.zoomBtn} ${fit ? S.zoomOn : ''}`} onClick={() => setFit(true)}>
            {t('canvas.fit')}
          </button>
          <button type="button" className={`${S.zoomBtn} ${!fit ? S.zoomOn : ''}`} onClick={() => setFit(false)}>
            100%
          </button>
          <span className={S.small}>
            {svgSize.w} × {svgSize.h} px{fit && scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
          </span>
        </div>
      )}
      {missing.length > 0 && (
        <div className={`${S.canvasPaper} ${S.canvasEmpty}`}>
          {t('edit.missing', { dims: missing.map((d) => dimensionName(d, lang)).join(', ') })}
        </div>
      )}
      {error && <div className={`${S.notice} ${S.error}`}>{t('edit.error', { msg: error })}</div>}
      {!hidden && palette && palette.status === 'extended' && (
        <div className={`${S.notice} ${S.warn}`}>{t('style.paletteTooMany', { colors: palette.colors, n: palette.categories })}</div>
      )}
      {!hidden && palette && palette.status === 'continuous' && (
        <div className={`${S.notice} ${S.warn}`}>{t('style.paletteContinuous')}</div>
      )}
      <div
        className={`${S.canvasPaper} ${S.canvasSheet}`}
        style={{
          display: hidden ? 'none' : 'block',
          width: svgSize ? svgSize.w * scale + 2 * PAPER_PAD : undefined,
          height: svgSize ? svgSize.h * scale + 2 * PAPER_PAD : undefined,
        }}
      >
        <div ref={ref} style={{ transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: '0 0' }} />
      </div>
    </div>
  )
}
