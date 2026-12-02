import icon from './regdiag.svg'
import thumbnail from './regdiag_thumb.svg'

// BioChartist: the four plots that check a linear regression, as R's plot(lm)
export const metadata = {
  name: 'Regression diagnostics',
  id: 'igraphs.regdiag',
  thumbnail,
  icon,
  categories: ['correlations', 'distributions'],
  description:
    "Whether a linear regression (one or more predictors) meets its assumptions: residuals against fitted values, normal Q-Q of the residuals, scale-location and residuals against leverage with Cook's distance, as R's plot(lm). With the LOWESS curve, the most extreme points named, and the Shapiro-Wilk and Breusch-Pagan tests.",
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
