import React, { useCallback, useState, useMemo } from 'react'
import { Row, Col } from 'react-bootstrap'
import {
  getOptionsConfig,
  getContainerOptions,
  getDefaultOptionsValues,
  getEnabledOptions,
  getTypeName,
} from '@rawgraphs/rawgraphs-core'
import ChartOptionNumber from './ChartOptionTypes/ChartOptionNumber'
import ChartOptionText from './ChartOptionTypes/ChartOptionText'
import ChartOptionColor from './ChartOptionTypes/ChartOptionColor'
import ChartOptionColorScaleWrapper from './ChartOptionTypes/ChartOptionColorScaleWrapper'
import ChartOptionBoolean from './ChartOptionTypes/ChartOptionBoolean'
import get from 'lodash/get'
import map from 'lodash/map'
import styles from './ChartOptions.module.scss'
import omit from 'lodash/omit'
import StylePanel from '../Inspector'
import { Group } from '../Inspector/controls'
import { useOptionText, useT } from '../../biochartist/i18n'
import { optionApplies, optionCategory } from '../../biochartist/inspectorCategories'

const CHART_OPTION_COMPONENTS = {
  number: ChartOptionNumber,
  text: ChartOptionText,
  color: ChartOptionColor,
  colorScale: ChartOptionColorScaleWrapper,
  boolean: ChartOptionBoolean,
}

function getPartialMapping(mapping, dimension, repeatIndex) {
  const nv = get(mapping[dimension], `value[${repeatIndex}]`)
  return {
    ...mapping,
    [dimension]: {
      ...mapping[dimension],
      value: [nv],
    },
  }
}

function getPartialMappedData(mappedData, dimension, repeatIndex) {
  return Array.isArray(mappedData)
    ? mappedData.map((datum) => {
        const value = get(datum[dimension], `[${repeatIndex}]`)
        return {
          ...datum,
          [dimension]: value,
        }
      })
    : mappedData
}

function getDefaultForRepeat(def, index) {
  if (Array.isArray(def.repeatDefault)) {
    return get(def.repeatDefault, `[${index}]`, def.default)
  }
  return def.default
}

function WrapControlComponent({
  type,
  optionId,
  setVisualOptions,
  label,
  repeatIndex,
  ...props
}) {
  const Component = CHART_OPTION_COMPONENTS[type]

  const remainingOptions = useMemo(() => {
    if (type !== 'colorScale') {
      return null
    }

    return Object.keys(omit(props.visualOptions, optionId))
      .map((k) => JSON.stringify(get(props.visualOptions, k, '')))
      .join('-')
  }, [type, props.visualOptions, optionId])

  const domainFromChart = useMemo(() => {
    if (type !== 'colorScale') {
      return null
    }
    if (props.domain && props.chart[props.domain]) {
      //as sometimes the current chart is not in synch with current options (chart is set before options, we just handle an exception)
      //everything should be ok on the next render.
      try {
        const domain = props.chart[props.domain](
          props.mappedData,
          props.mapping,
          props.visualOptions
        )
        return domain
      } catch (e) {
        return null
      }
    } else {
      return null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    type,
    props.chart,
    props.domain,
    props.mappedData,
    props.mapping,
    remainingOptions,
  ])

  const mappingValue = useMemo(() => {
    if (type !== 'colorScale') {
      return null
    }
    return domainFromChart
      ? '__custom__'
      : get(props.mapping, `[${props.dimension}].value`)
  }, [domainFromChart, props.dimension, props.mapping, type])

  const colorDataType = useMemo(() => {
    if (type !== 'colorScale') {
      return null
    }
    if (domainFromChart) {
      return domainFromChart.type
    }
    return props.dataTypes[mappingValue]
      ? getTypeName(props.dataTypes[mappingValue])
      : 'string'
  }, [type, props.dataTypes, domainFromChart, mappingValue])

  const colorDataset = useMemo(() => {
    if (type !== 'colorScale') {
      return null
    }
    if (domainFromChart) {
      return domainFromChart.domain
    }

    if (props.mappedData) {
      return props.mappedData
        .map((d) => get(d, props.dimension))
        .filter(
          (item) => item !== undefined && !(Array.isArray(item) && !item.length)
        )
    } else {
      return []
    }
  }, [type, props.dimension, domainFromChart, props.mappedData])

  const handleControlChange = useCallback(
    (nextValue, meta) => {
      setVisualOptions((visualOptions) => {
        let newValue = nextValue
        if (repeatIndex !== undefined) {
          newValue = visualOptions[optionId] || []
          newValue[repeatIndex] = nextValue
        }
        return {
          ...visualOptions,
          [optionId]: newValue,
        }
      }, meta) // meta.auto: the control set itself up, the user did not change it
    },
    [optionId, repeatIndex, setVisualOptions]
  )

  return (
    <Component
      type={type}
      domainFromChart={domainFromChart}
      mappingValue={mappingValue}
      colorDataType={colorDataType}
      colorDataset={colorDataset}
      optionId={optionId}
      label={
        repeatIndex !== undefined ? (
          <React.Fragment>
            {label} ({repeatIndex + 1})
          </React.Fragment>
        ) : (
          label
        )
      }
      {...omit(props, [
        'mapping',
        'visualOptions',
        'chart',
        'dataset',
        'dataTypes',
        'mappedData',
      ])}
      onChange={handleControlChange}
    />
  )
}

// Category colours are picked in Style. The colour-scale editor of a category scale stays
// mounted but out of sight: it also keeps the scale in step with the mapped data, and it
// is what switches to a gradient (shown) when a number or date drives the colour.
const isCategoryScale = (def, value) =>
  def.type === 'colorScale' && ((Array.isArray(value) ? value[0] : value)?.scaleType ?? 'ordinal') === 'ordinal'

const ChartOptions = ({
  chart,
  dataset,
  mapping,
  dataTypes,
  visualOptions,
  setVisualOptions,
  error,
  mappedData,
  styleOptions,
  setStyleOptions,
  category, // show only the options of this panel page (see inspectorCategories)
  exclude, // option ids the page already edits with its own controls
  flat, // no group headers
  query, // only options whose name contains this text
  legendBeside = true, // false when the legend is moved off the right side (Style)
}) => {
  const t = useT()
  const tr = useOptionText()
  const optionsConfig = useMemo(() => {
    return getOptionsConfig(chart?.visualOptions)
  }, [chart])
  const shownConfig = useMemo(() => {
    if (!category) return optionsConfig
    return Object.fromEntries(
      Object.entries(optionsConfig).filter(
        ([id, def]) =>
          optionCategory(id, def) === category &&
          !(exclude && exclude.includes(id)) &&
          optionApplies(id, def, chart, mapping)
      )
    )
  }, [optionsConfig, category, exclude, chart, mapping])
  const needle = (query || '').trim().toLowerCase()
  const matches = (def) =>
    !needle || String(tr(def.label)).toLowerCase().includes(needle) || String(def.label).toLowerCase().includes(needle)

  const [collapseStatus, setCollapseStatus] = useState(() => {
    const groups = {}
    for (const option in shownConfig) {
      const group = shownConfig[option].group
      if (!groups.hasOwnProperty(group)) {
        groups[group] = true
      }
    }
    return groups
  })

  const enabledOptions = useMemo(() => {
    return getEnabledOptions(optionsConfig, visualOptions, mapping)
  }, [optionsConfig, visualOptions, mapping])

  // const enabledGroupsByName = useMemo(() => {
  //   const enabledGroupsNames = Object.keys(optionsConfig).map(optionName => enabledOptions[optionName] ? optionsConfig[optionName].group : null).filter(x => !!x)
  //   return mapValues(keyBy(enabledGroupsNames), x => true)
  // }, [enabledOptions, optionsConfig])
  // // #TODO we can use enabledGroupsByName to disable the group

  const optionsDefinitionsByGroup = useMemo(() => {
    // update "collapseStatus" state
    // add/remove options groups when selected charts changes
    const groups = {}
    for (const option in shownConfig) {
      const group = shownConfig[option].group
      if (!groups.hasOwnProperty(group)) {
        // on a category page the groups start open
        groups[group] = category ? false : group !== 'artboard'
      }
    }
    setCollapseStatus(groups)
    return Object.keys(shownConfig).reduce((acc, optionId) => {
      const option = shownConfig[optionId]
      const group = option?.group || ''
      if (!acc[group]) {
        acc[group] = {}
      }
      acc[group][optionId] = option
      return acc
    }, {})
  }, [shownConfig, category])

  const containerOptions = useMemo(() => {
    const defaultOptionsValues = getDefaultOptionsValues(optionsConfig, mapping)
    const opts = {
      ...defaultOptionsValues,
      ...visualOptions,
    }
    return getContainerOptions(optionsConfig, opts)
  }, [mapping, optionsConfig, visualOptions])

  const renderOption = (def, optionId) => {
    if (!matches(def)) return null
    // an option that depends on another switch (Y range needs "set manually", legend width needs
    // "show legend") appears once that switch is on, instead of sitting there doing nothing
    if (!enabledOptions[optionId]) return null
    const hide = isCategoryScale(def, visualOptions?.[optionId])
    // repeated options: notice that value is set to a default if undefined
    // this is caused by changes in shapes of the mapping object
    // (when a new value is dragged to the dimension that repeats the option)
    // the same approach is applied in option validation by the raw core lib
    const control = def.repeatFor ? (
      get(
        mapping,
        `[${def.repeatFor}].value`,
        []
      ).map((v, repeatIndex) => (
        <WrapControlComponent
          className={styles['chart-option']}
          key={optionId + repeatIndex}
          repeatIndex={repeatIndex}
          {...def}
          label={tr(def.label)}
          optionId={optionId}
          error={error?.errors?.[optionId + repeatIndex]}
          value={
            visualOptions?.[optionId]?.[repeatIndex] ??
            getDefaultForRepeat(def, repeatIndex)
          }
          mapping={
            def.type === 'colorScale'
              ? getPartialMapping(mapping, def.repeatFor, repeatIndex)
              : undefined
          }
          chart={def.type === 'colorScale' ? chart : undefined}
          dataset={def.type === 'colorScale' ? dataset : undefined}
          dataTypes={
            def.type === 'colorScale' ? dataTypes : undefined
          }
          visualOptions={
            def.type === 'colorScale' ? visualOptions : undefined
          }
          mappedData={getPartialMappedData(
            mappedData,
            def.repeatFor,
            repeatIndex
          )}
          setVisualOptions={setVisualOptions}
          isEnabled={enabledOptions[optionId]}
        />
      ))
    ) : (
      <WrapControlComponent
        className={styles['chart-option']}
        key={optionId}
        {...def}
        label={tr(def.label)}
        optionId={optionId}
        error={error?.errors?.[optionId]}
        value={visualOptions?.[optionId]}
        mapping={def.type === 'colorScale' ? mapping : undefined}
        chart={def.type === 'colorScale' ? chart : undefined}
        dataset={def.type === 'colorScale' ? dataset : undefined}
        dataTypes={def.type === 'colorScale' ? dataTypes : undefined}
        visualOptions={
          def.type === 'colorScale' ? visualOptions : undefined
        }
        mappedData={mappedData}
        setVisualOptions={setVisualOptions}
        isEnabled={enabledOptions[optionId]}
      />
    )
    return hide ? (
      <div key={optionId} style={{ display: 'none' }}>
        {control}
      </div>
    ) : (
      control
    )
  }

  // chart groups are plain ids ("artboard", "labels"); unknown ones are shown as they are
  const groupTitle = (name) => {
    const key = 'optgroup.' + String(name).toLowerCase()
    const label = t(key)
    return label === key ? name : label
  }

  const legendNote = visualOptions.showLegend && legendBeside && (
    <p className={styles['legend-note']}>
      {t('insp.legendNote', { w: containerOptions?.width, h: containerOptions?.height })}
    </p>
  )

  if (flat || needle) {
    return (
      <div className={styles['chart-options']}>
        {Object.values(optionsDefinitionsByGroup).flatMap((options) => map(options, renderOption))}
        {category === 'legend' && legendNote}
      </div>
    )
  }

  return (
    <div className={styles['chart-options']}>
      {map(optionsDefinitionsByGroup, (options, groupName) => {
        const allHidden = Object.keys(options).every((id) => isCategoryScale(options[id], visualOptions?.[id]))
        return (
          <div key={groupName} style={allHidden ? { display: 'none' } : undefined}>
          <Group
            title={groupTitle(groupName)}
            open={!collapseStatus[groupName]}
            onToggle={() =>
              setCollapseStatus({
                ...collapseStatus,
                [groupName]: !collapseStatus[groupName],
              })
            }
          >
            {map(options, renderOption)}
            {groupName === 'artboard' && legendNote}
          </Group>
          </div>
        )
      })}
      {setStyleOptions && (
        <StylePanel style={styleOptions} setStyle={setStyleOptions} />
      )}
    </div>
  )
}

export default ChartOptions
