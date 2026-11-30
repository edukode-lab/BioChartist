// Loads the user's table in three stages: the raw text as given (file, paste,
// sample) -> rows read from it (CSV / TSV / JSON) -> the typed dataset the
// charts use (rawgraphs-core). Started from RAWGraphs' data loader, reduced to
// what BioChartist uses: its project file keeps the same fields.
import { inferTypes, parseDataset } from '@rawgraphs/rawgraphs-core'
import { inferTypesWithDates } from '../biochartist/dataOps'
import get from 'lodash/get'
import { useCallback, useRef, useState } from 'react'
import { DefaultSeparator, localeList, WEBWORKER_ACTIVE } from '../constants'
import { parseDatasetInWorker } from '../worker'
import { normalizeJsonArray, parseAndCheckData } from './useDataLoaderUtils/parser'
import { detectNumberFormat } from '../biochartist/numberFormat'

export default function useDataLoader() {
  // 1. raw input and where it came from
  const [userInput, setUserInput] = useState('')
  const [dataSource, setDataSource] = useState(null)
  // 2. rows read from it, or why they could not be read
  const [userData, setUserData] = useState(null)
  const [userDataType, setUserDataType] = useState(null)
  const [parseError, setParserError] = useState(null)
  // how the text is written: column separator, number format, date language
  const [separator, setSeparator] = useState(DefaultSeparator)
  const [thousandsSeparator, setThousandsSeparator] = useState('')
  const [decimalsSeparator, setDecimalsSeparator] = useState('.')
  const [locale, setLocale] = useState(navigator.language || 'en-US')
  // 3. typed dataset, ready for the charts
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  // Typing runs in a worker. When edits come quickly only the last request
  // may set the data (an older result arriving late would undo the newer
  // edit), and a failure is shown instead of silently clearing the data.
  const parseRequest = useRef(0)
  const parse = useCallback(
    (rows, dataTypes, numberFormat, rowsLocale = locale) => {
      const request = ++parseRequest.current
      const options = {
        locale: rowsLocale,
        decimal: numberFormat.decimal,
        group: numberFormat.group,
        dateLocale: get(localeList, rowsLocale),
      }
      setLoading(true)
      const run = Promise.resolve().then(() =>
        WEBWORKER_ACTIVE
          ? parseDatasetInWorker(rows, dataTypes, options)
          : parseDataset(rows, dataTypes || inferTypesWithDates(inferTypes, rows, options), options)
      )
      return run
        .then(
          (result) => {
            if (request === parseRequest.current) setData(result)
          },
          (err) => {
            if (request === parseRequest.current) setParserError((err && err.message) || String(err))
          }
        )
        .finally(() => {
          if (request === parseRequest.current) setLoading(false)
        })
    },
    [locale]
  )

  // read numbers with the decimal separator the table uses ("0,125" is not 125)
  const numberFormatOf = (rows) => {
    const numberFormat = detectNumberFormat(rows)
    setDecimalsSeparator(numberFormat.decimal)
    setThousandsSeparator(numberFormat.group)
    return numberFormat
  }

  /** New data from outside: text in any supported format. */
  function setUserDataAndDetect(str, source, options) {
    const [dataType, parsed, error, extra] = parseAndCheckData(str, {
      separator: get(options, 'separator', null),
    })
    setUserInput(str)
    setDataSource(source)
    setUserDataType(dataType)
    setParserError(error)
    if (extra && typeof extra === 'object' && 'separator' in extra) setSeparator(extra.separator)
    if (error) return
    let rows = parsed
    if (dataType === 'json') {
      // there is no JSON tree browser: an array of records is a table,
      // anything else cannot be loaded (and must say so)
      if (!Array.isArray(parsed) || !parsed.length) {
        setParserError('JSON_NOT_TABLE')
        return
      }
      rows = normalizeJsonArray(parsed)
    }
    setUserData(rows)
    parse(rows, undefined, numberFormatOf(rows))
  }

  /** A dataset shipped with the app, read with its known separator. */
  function loadSample(rawData, sampleSeparator) {
    setSeparator(sampleSeparator)
    setUserDataAndDetect(rawData, { type: 'sample' }, { separator: sampleSeparator })
  }

  /**
   * The raw rows after an edit in the data table (or a layout change), typed
   * with the given types (undefined = infer them again). The edit may have
   * changed how numbers are written ("0,125" -> "0.125"), so it is checked again.
   */
  function replaceData(rows, dataTypes) {
    setUserData(rows)
    setParserError(null)
    return parse(rows, dataTypes, numberFormatOf(rows))
  }

  const reset = useCallback(() => {
    parseRequest.current++ // a parse still running must not bring the data back
    setLoading(false)
    setData(null)
    setUserData(null)
    setUserDataType(null)
    setUserInput('')
    setDataSource(null)
    setParserError(null)
  }, [])

  /** A saved project (see serializeProject in rawgraphs-core). */
  function hydrateFromSavedProject(project) {
    setUserInput(project.userInput)
    setUserDataType(project.userDataType)
    setSeparator(project.separator)
    setLocale(project.locale)
    setDataSource(project.dataSource)
    setUserData(project.userData)
    setParserError(project.parseError)
    // the number format is read from the rows, like on any load: projects
    // saved by older versions did not always store the right one
    parse(project.userData, project.dataTypes, numberFormatOf(project.userData), project.locale)
  }

  return {
    userInput,
    setUserInput: setUserDataAndDetect,
    userData,
    userDataType,
    parseError,
    // RAWGraphs' "stack on a column": not offered, kept empty in project files
    unstackedData: null,
    unstackedColumns: null,
    stackDimension: undefined,
    separator,
    thousandsSeparator,
    decimalsSeparator,
    locale,
    dataSource,
    data,
    loading,
    loadSample,
    replaceData,
    resetDataLoader: reset,
    hydrateFromSavedProject,
  }
}
