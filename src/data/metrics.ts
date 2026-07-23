import type { TranslationKey } from '../i18n/translations'

export interface Metric {
  value: string
  labelKey: TranslationKey
}

export const metrics: Metric[] = [
  { value: "10+", labelKey: "metrics.m1" },
  { value: "40M+", labelKey: "metrics.m2" },
  { value: "99.97%", labelKey: "metrics.m3" },
  { value: "PCI DSS", labelKey: "metrics.m4" },
];
