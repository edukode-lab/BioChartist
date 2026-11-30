import { describe, expect, it } from 'vitest'
import * as charts from '@rawgraphs/rawgraphs-charts'
import { baseOptions } from '@rawgraphs/rawgraphs-core'
import { OPTION_LABELS_ES, OPTION_VALUES_ES } from './i18n.options'

const all = Object.values(charts).filter((c) => c && c.visualOptions)

describe('Spanish names of chart options', () => {
  it('covers every option label of every chart', () => {
    const missing = new Set()
    all.forEach((c) =>
      Object.values({ ...baseOptions, ...c.visualOptions }).forEach((def) => {
        if (def.label && !(def.label in OPTION_LABELS_ES)) missing.add(def.label)
      })
    )
    expect([...missing]).toEqual([])
  })

  it('covers every choice of select options', () => {
    const missing = new Set()
    all.forEach((c) =>
      Object.values(c.visualOptions).forEach((def) =>
        (def.options || []).forEach((o) => {
          const label = typeof o === 'object' ? o.label : o
          // numbers and blend-mode keywords are shown as they are
          if (typeof label === 'string' && !/^[a-z-]+$/.test(label) && !(label in OPTION_VALUES_ES)) missing.add(label)
        })
      )
    )
    expect([...missing]).toEqual([])
  })
})
