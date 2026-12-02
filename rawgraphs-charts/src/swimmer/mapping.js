import { rowColor, toNumber } from '../statchart'

// one row per subject, or one per event of each subject (the bar takes the longest end)
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['start', 'group', 'eventTime', 'eventKind', 'ongoing', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    subject: d[mapping.subject.value],
    end: toNumber(d[mapping.end.value]),
    start: mapping.start.value ? toNumber(d[mapping.start.value]) : 0,
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    eventTime: mapping.eventTime.value ? toNumber(d[mapping.eventTime.value]) : NaN,
    event: mapping.eventKind.value ? d[mapping.eventKind.value] : undefined,
    ongoing: mapping.ongoing.value ? d[mapping.ongoing.value] : undefined,
    color: color(d),
  }))
}
