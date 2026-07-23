import type { TranslationKey } from '../i18n/translations'

export interface PipelineModule {
  id: string
  num: string
  nameKey: TranslationKey
  descKey: TranslationKey
  metric: string
  metricLabelKey: TranslationKey
  color: string
  inputKey: TranslationKey
  engineKey: TranslationKey
  outputKey: TranslationKey
}

export const modules: PipelineModule[] = [
  {
    id: 'onboarding', num: '01',
    nameKey: 'pipeline.m1Name', descKey: 'pipeline.m1Desc',
    metric: '2.4s', metricLabelKey: 'pipeline.m1Metric',
    color: 'cyan',
    inputKey: 'pipeline.m1Input', engineKey: 'pipeline.m1Engine', outputKey: 'pipeline.m1Output',
  },
  {
    id: 'data-stream', num: '02',
    nameKey: 'pipeline.m2Name', descKey: 'pipeline.m2Desc',
    metric: '99.97%', metricLabelKey: 'pipeline.m2Metric',
    color: 'rose',
    inputKey: 'pipeline.m2Input', engineKey: 'pipeline.m2Engine', outputKey: 'pipeline.m2Output',
  },
  {
    id: 'reconciliation', num: '03',
    nameKey: 'pipeline.m3Name', descKey: 'pipeline.m3Desc',
    metric: '98.5%', metricLabelKey: 'pipeline.m3Metric',
    color: 'purple',
    inputKey: 'pipeline.m3Input', engineKey: 'pipeline.m3Engine', outputKey: 'pipeline.m3Output',
  },
  {
    id: 'disputes', num: '04',
    nameKey: 'pipeline.m4Name', descKey: 'pipeline.m4Desc',
    metric: '67%', metricLabelKey: 'pipeline.m4Metric',
    color: 'amber',
    inputKey: 'pipeline.m4Input', engineKey: 'pipeline.m4Engine', outputKey: 'pipeline.m4Output',
  },
]

export const colorMap: Record<string, string> = {
  cyan: 'border-cyan/30 group-hover:border-cyan/60 shadow-cyan/5 group-hover:shadow-cyan/15 bg-cyan/10 text-cyan border-cyan/20',
  rose: 'border-rose/30 group-hover:border-rose/60 shadow-rose/5 group-hover:shadow-rose/15 bg-rose/10 text-rose border-rose/20',
  purple: 'border-purple/30 group-hover:border-purple/60 shadow-purple/5 group-hover:shadow-purple/15 bg-purple/10 text-purple border-purple/20',
  amber: 'border-amber/30 group-hover:border-amber/60 shadow-amber/5 group-hover:shadow-amber/15 bg-amber/10 text-amber border-amber/20',
}

export const frontBg: Record<string, string> = {
  cyan: 'from-cyan/8 to-cyan/2',
  rose: 'from-rose/8 to-rose/2',
  purple: 'from-purple/8 to-purple/2',
  amber: 'from-amber/8 to-amber/2',
}

export const backBorder: Record<string, string> = {
  cyan: 'border-cyan/30 group-hover:border-cyan/60',
  rose: 'border-rose/30 group-hover:border-rose/60',
  purple: 'border-purple/30 group-hover:border-purple/60',
  amber: 'border-amber/30 group-hover:border-amber/60',
}
