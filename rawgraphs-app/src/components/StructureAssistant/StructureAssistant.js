import React, { useEffect, useMemo, useState } from 'react'
import S from './StructureAssistant.module.scss'
import { analyzeStructure, matrixToListCsv } from '../../igraphs/structure'
import {
  getExcelSession,
  setExcelSession,
  sheetToCsv,
  subscribeExcelSession,
} from '../../igraphs/excelSession'

function SheetPicker({ onLoadCsv }) {
  const [session, setSession] = useState(getExcelSession())
  useEffect(() => subscribeExcelSession(setSession), [])
  if (!session) return null

  const load = (sheet, headerRow) => {
    const { csv, info } = sheetToCsv(
      session.XLSX,
      session.workbook,
      sheet,
      headerRow
    )
    setExcelSession({ ...session, active: sheet, headerRow, info })
    onLoadCsv(csv)
  }
  const { info } = session
  return (
    <div className={S.sheetbar}>
      <span className={S.reason}>{session.fileName}</span>
      {session.sheets.length > 1 && (
        <label className={S.reason}>
          Sheet{' '}
          <select
            className={S.select}
            value={session.active}
            onChange={(e) => load(e.target.value, null)}
          >
            {session.sheets.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name} ({s.rows}×{s.cols})
              </option>
            ))}
          </select>
        </label>
      )}
      <label className={S.reason}>
        Header row{' '}
        <input
          className={S.num}
          type="number"
          min="1"
          value={info.headerRow + 1}
          onChange={(e) => {
            const v = parseInt(e.target.value, 10)
            if (v >= 1) load(session.active, v - 1)
          }}
        />
        {info.detected && info.skippedRows > 0 && (
          <span className={S.score}> auto: skipped {info.skippedRows}</span>
        )}
      </label>
      {info.hasMoreColumns && (
        <span className={S.reason}>More tables found to the right.</span>
      )}
    </div>
  )
}

export default function StructureAssistant({ data, onLoadCsv, onChooseChart }) {
  const result = useMemo(() => (data ? analyzeStructure(data) : null), [data])
  if (!result) return null

  return (
    <div className={S.panel}>
      <div className={S.header}>
        <h3 className={S.title}>Structure assistant</h3>
        <SheetPicker onLoadCsv={onLoadCsv} />
      </div>

      <div className={S.detected}>Detected: {result.title}</div>
      {result.notes.map((n) => (
        <div key={n} className={S.note}>
          {n}
        </div>
      ))}

      {result.matrix && (
        <div className={S.row} style={{ marginTop: 12 }}>
          <span className={S.reason}>
            Charts like chord and sankey need one row per link (source, target,
            value).
          </span>
          <button
            type="button"
            className={`${S.btn} ${S.primary}`}
            onClick={() => onLoadCsv(matrixToListCsv(data, result.matrix))}
          >
            Convert matrix to list
          </button>
        </div>
      )}

      {result.suggestions.length > 0 && (
        <>
          <div className={S.section}>Compatible charts</div>
          {result.suggestions.map((s) => (
            <div key={s.chartId} className={S.row}>
              <span>
                {s.name} <span className={S.reason}>· {s.reason}</span>
              </span>
              <span>
                <span className={S.score}>{Math.round(s.score * 100)}%</span>{' '}
                <button
                  type="button"
                  className={S.btn}
                  onClick={() => onChooseChart(s.chartId)}
                >
                  Use
                </button>
              </span>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
