import * as Comlink from 'comlink'
import Worker from './worker?worker'

// started on the first parse and kept for the next ones
let parsingWorker
let parsingWorkerProxy

export function parseDatasetInWorker(data, dataTypes, parsingOptions) {
  if (!parsingWorker) {
    parsingWorker = new Worker()
    parsingWorkerProxy = Comlink.wrap(parsingWorker)
  }
  return parsingWorkerProxy.parseDataset(data, dataTypes, parsingOptions)
}
