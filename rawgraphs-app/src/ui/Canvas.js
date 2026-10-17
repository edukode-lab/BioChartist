import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../igraphs/i18n'
import { renderChart } from '../igraphs/render'
import { missingDimensions } from '../igraphs/autoMap'
import { dimensionName } from '../igraphs/dimensionHelp'
import { colorMatrixValues, CVD_MATRICES, pickCategory } from '../igraphs/figurePick'

// The chart is drawn at its real size and scaled down with a CSS transform to
// fit the pane, so the exported SVG is never touched.
const PAPER_PAD = 12

const EDITOR_ICON = (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
  </svg>
)

/**
 * @param {number[]} zoomLevels  fixed zooms offered next to "Fit" (1 = 100%)
 * @param {function} onOpenEditor  shows a button that opens the figure editor
 * @param {function} onPick  called with a panel category when a part of the figure is clicked
 * @param {string} vision  colour-vision preview (figurePick CVD_MODES); screen only, never exported
 */
export function Canvas({ chart, data, mapping, visualOptions, style, onRendered, zoomLevels = [1], onOpenEditor, onPick, vision = 'none' }) {
  const t = useT()
  const lang = useLang()
  const ref = useRef(null)
  const area = useRef(null)
  const [error, setError] = useState(null)
  const [svgSize, setSvgSize] = useState(null)
  const [box, setBox] = useState(null)
  const [zoom, setZoom] = useState('fit') // 'fit' or a fixed scale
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
      const result = renderChart(node, { chart, data, mapping, visualOptions, style, lang })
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
  }, [chart, data, mapping, visualOptions, style, lang, missing.length])

  useEffect(() => {
    const el = area.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const hidden = missing.length || error
  const fit = zoom === 'fit'
  let scale = fit ? 1 : zoom
  if (fit && svgSize && box) {
    const pad = 2 * (PAPER_PAD + 20)
    scale = Math.min(1, (box.w - pad) / svgSize.w, (box.h - pad - 30) / svgSize.h)
    scale = Math.max(0.1, scale)
  }

  return (
    <div ref={area} className={`${S.canvasArea} ${S.canvasFit}`}>
      {svgSize && !hidden && (
        <div className={S.zoomBar}>
          <button type="button" className={`${S.zoomBtn} ${fit ? S.zoomOn : ''}`} onClick={() => setZoom('fit')}>
            {t('canvas.fit')}
          </button>
          {zoomLevels.map((z) => (
            <button key={z} type="button" className={`${S.zoomBtn} ${zoom === z ? S.zoomOn : ''}`} onClick={() => setZoom(z)}>
              {Math.round(z * 100)}%
            </button>
          ))}
          <span className={S.small}>
            {svgSize.w} × {svgSize.h} px{fit && scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
          </span>
          {onOpenEditor && (
            <button type="button" className={`${S.zoomBtn} ${S.editorBtn}`} onClick={onOpenEditor} title={t('editor.openHint')}>
              {EDITOR_ICON}
              {t('editor.open')}
            </button>
          )}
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
      {CVD_MATRICES[vision] && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter id={`ig-cvd-${vision}`}>
            <feColorMatrix type="matrix" values={colorMatrixValues(CVD_MATRICES[vision])} />
          </filter>
        </svg>
      )}
      <div
        className={`${S.canvasPaper} ${S.canvasSheet} ${onPick ? S.pickable : ''}`}
        style={{
          display: hidden ? 'none' : 'block',
          width: svgSize ? svgSize.w * scale + 2 * PAPER_PAD : undefined,
          height: svgSize ? svgSize.h * scale + 2 * PAPER_PAD : undefined,
          filter: vision === 'grayscale' ? 'grayscale(1)' : CVD_MATRICES[vision] ? `url(#ig-cvd-${vision})` : undefined,
        }}
        onClick={
          onPick
            ? (e) => {
                const cat = pickCategory(e.target, ref.current && ref.current.querySelector('svg'))
                if (cat) onPick(cat)
              }
            : undefined
        }
      >
        <div
          ref={ref}
          style={{
            // the real size, so a zoomed-in figure adds no empty scroll space
            width: svgSize ? svgSize.w : undefined,
            transform: scale !== 1 ? `scale(${scale})` : undefined,
            transformOrigin: '0 0',
          }}
        />
      </div>
    </div>
  )
}
