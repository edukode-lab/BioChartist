// Parses (and types) the loaded table off the main thread, so large sheets do
// not freeze the page.
import * as Comlink from 'comlink'
import { inferTypes, parseDataset } from '@rawgraphs/rawgraphs-core'
import { inferTypesWithDates } from '../biochartist/dataOps'

const obj = {
  parseDataset(data, dataTypes, parsingOptions) {
    // no types given: guess them, with the date formats lab sheets use
    const types = dataTypes || inferTypesWithDates(inferTypes, data, parsingOptions)
    let out = parseDataset(data, types, parsingOptions)
    out.errors = (out.errors || []).map((err) => ({
      row: err.row,
      error: err.error,
    }))
    return out
  },
}

Comlink.expose(obj)
