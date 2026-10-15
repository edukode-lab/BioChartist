import React, { useCallback } from 'react'
import { Button } from 'react-bootstrap'
import { useDropzone } from 'react-dropzone'
import classNames from 'classnames'
import S from './UploadFile.module.scss'
import { setExcelSession, sheetToCsv } from '../../../igraphs/excelSession'

const EXCEL_EXT = /\.(xlsx|xlsm|xlsb|xls|ods)$/i

export default function UploadFile({ setUserInput, setLoadingError }) {
  const readExcel = useCallback(
    async (file) => {
      try {
        const XLSX = await import('xlsx')
        const workbook = XLSX.read(await file.arrayBuffer(), {
          type: 'array',
          cellDates: true,
        })
        const sheets = workbook.SheetNames.map((name) => {
          const ref = workbook.Sheets[name]['!ref']
          const range = ref ? XLSX.utils.decode_range(ref) : null
          return {
            name,
            rows: range ? range.e.r + 1 : 0,
            cols: range ? range.e.c + 1 : 0,
          }
        })
        const first = sheets.find((s) => s.rows > 0) || sheets[0]
        if (!first) throw new Error('The workbook has no sheets')
        const { csv, info } = sheetToCsv(XLSX, workbook, first.name)
        setExcelSession({
          XLSX,
          workbook,
          fileName: file.name,
          sheets,
          active: first.name,
          headerRow: null,
          info,
        })
        setUserInput(csv)
        setLoadingError(null)
      } catch (err) {
        setExcelSession(null)
        setLoadingError(`Could not read the Excel file: ${err.message}`)
      }
    },
    [setLoadingError, setUserInput]
  )

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (!acceptedFiles.length) return
      const file = acceptedFiles[0]
      if (EXCEL_EXT.test(file.name)) {
        readExcel(file)
        return
      }
      setExcelSession(null)
      const reader = new FileReader()
      reader.addEventListener('load', (e) => {
        setUserInput(e.target.result)
        setLoadingError(null)
      })
      reader.readAsText(file)
    },
    [readExcel, setLoadingError, setUserInput]
  )

  const { getRootProps, getInputProps, isDragReject, isDragAccept } =
    useDropzone({
      onDrop,
      accept:
        '.csv,.tsv,.txt,.json,.xlsx,.xlsm,.xlsb,.xls,.ods,text/csv,text/plain,application/json,text/tab-separated-values,application/vnd.ms-excel',
      maxFiles: 1,
    })

  return (
    <div
      className={classNames(S.dropzone, {
        [S.reject]: isDragReject,
        [S.accept]: isDragAccept,
      })}
      {...getRootProps()}
    >
      <input {...getInputProps()} />
      <span>Drag a file (Excel, CSV, TSV, JSON) here or </span>
      <Button className={S['browse-button']} color="primary">
        Browse
      </Button>
      <span>a file from your computer</span>
      {isDragAccept && <p>All files will be accepted</p>}
      {isDragReject && <p>Some files will be rejected</p>}
    </div>
  )
}
