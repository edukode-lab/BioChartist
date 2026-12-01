// Paste cells copied from Excel and see them as a tidy table (headers, column
// types, warnings) before using them. An invisible textarea covers the zone,
// so Ctrl+V and right-click > Paste both work.
import React, { useMemo, useState } from 'react'
import S from './ui.module.scss'
import { NumberParser } from '@rawgraphs/rawgraphs-core'
import { useT } from '../biochartist/i18n'
import { PasteIcon } from './ZoneIcons'
import { detectNumberFormat } from '../biochartist/numberFormat'

const PREVIEW_ROWS = 50
const letter = (i) => (i >= 26 ? letter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26))

export function detectSeparator(line) {
  if (line.includes('\t')) return '\t'
  if (line.includes(';')) return ';'
  return ','
}

// quick split for the preview only; the real parser reads the text afterwards
function splitLine(line, sep) {
  if (sep === '\t') return line.split('\t').map((c) => c.trim())
  const out = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"'
        i++
      } else quoted = !quoted
    } else if (ch === sep && !quoted) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  out.push(cur.trim())
  return out
}

export function parsePasted(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim() !== '')
  if (!lines.length) return null
  const sep = detectSeparator(lines[0])
  const rows = lines.map((l) => splitLine(l, sep))
  return { sep, rows, width: Math.max(...rows.map((r) => r.length)) }
}

export default function PasteZone({ text, setText, onUse }) {
  const t = useT()
  const [hasHeader, setHasHeader] = useState(true)
  const parsed = useMemo(() => (text ? parsePasted(text) : null), [text])

  if (!parsed) {
    return (
      <div className={S.pasteZone}>
        <div className={S.zoneInner}>
          <div className={S.zoneIcon} aria-hidden="true">
            <PasteIcon />
          </div>
          <b>{t('home.pasteHere')}</b>
          <div className={S.small}>
            <kbd className={S.kbd}>Ctrl</kbd> + <kbd className={S.kbd}>V</kbd> · {t('home.pasteHint')}
          </div>
        </div>
        <textarea
          aria-label={t('home.pasteHere')}
          onPaste={(e) => {
            e.preventDefault()
            setText(e.clipboardData.getData('text/plain'))
          }}
          onChange={(e) => e.target.value.trim() && setText(e.target.value)}
          value=""
        />
      </div>
    )
  }

  const { rows, width, sep } = parsed
  const header = hasHeader ? rows[0] : Array.from({ length: width }, (_, i) => t('home.colName', { n: i + 1 }))
  const body = hasHeader ? rows.slice(1) : rows
  // numbers read exactly as the loader will read them ("0,5" depends on the
  // decimal separator the whole table uses)
  const numbers = new NumberParser(detectNumberFormat(body))
  const isNum = (v) => Number.isFinite(numbers.parse(v))
  const numeric = header.map((_, j) => body.length > 0 && body.some((r) => r[j]) && body.every((r) => !r[j] || isNum(r[j])))
  const ragged = rows.some((r) => r.length !== width)
  const unnamed = hasHeader && header.some((h) => !h)

  const use = () => {
    let out = text
    if (!hasHeader) out = header.join(sep) + '\n' + text
    onUse(out, sep)
  }

  return (
    <div>
      <div className={S.pvStats}>
        <span className={`${S.pvChip} ${S.pvOk}`}>✓ {t('home.pasteRows', { rows: body.length, cols: width })}</span>
        {header.map((h, j) => (
          <span key={j} className={S.pvChip}>
            {numeric[j] ? '#' : 'Aa'} {h || '—'}
          </span>
        ))}
        {ragged && <span className={`${S.pvChip} ${S.pvWarn}`}>! {t('home.pasteRagged')}</span>}
        {unnamed && <span className={`${S.pvChip} ${S.pvWarn}`}>! {t('home.pasteNoName')}</span>}
      </div>
      <div className={S.sheet}>
        <table>
          <thead>
            <tr className={S.sheetLetters}>
              <th className={S.sheetRn} />
              {header.map((_, j) => (
                <th key={j}>{letter(j)}</th>
              ))}
            </tr>
            <tr>
              <th className={S.sheetRn}>{hasHeader ? 1 : ''}</th>
              {header.map((h, j) => (
                <th key={j}>
                  <span className={S.sheetType}>{numeric[j] ? t('home.number') : t('home.text')}</span>
                  {h || '—'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.slice(0, PREVIEW_ROWS).map((r, i) => (
              <tr key={i}>
                <td className={S.sheetRn}>{i + (hasHeader ? 2 : 1)}</td>
                {header.map((_, j) => (
                  <td key={j} className={numeric[j] ? S.sheetN : undefined}>
                    {r[j] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {body.length > PREVIEW_ROWS && <div className={S.small}>{t('home.more', { n: body.length - PREVIEW_ROWS })}</div>}
      <div className={S.pvActions}>
        <label>
          <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
          {t('home.pasteHeader')}
        </label>
        <button type="button" className={S.btn} onClick={() => setText('')}>
          {t('home.pasteAgain')}
        </button>
        <button type="button" className={`${S.btn} ${S.primary}`} onClick={use}>
          {t('home.pasteUse')} →
        </button>
      </div>
    </div>
  )
}
