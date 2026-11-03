// BioChartist: significance tests for the mean ± error chart. The distribution
// functions follow the classic algorithms (Lanczos log-gamma, continued
// fraction for the incomplete beta, Hart's normal CDF, the studentized range
// of Copenhaver and Holland as in R's ptukey); the app checks them against
// SciPy (significance.test.js). No dependencies.
import { summarize } from './stats'

const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028,
  771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
]

export function lnGamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x)
  x -= 1
  let a = LANCZOS[0]
  const t = x + 7.5
  for (let i = 1; i < 9; i++) a += LANCZOS[i] / (x + i)
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a)
}

function betaCF(x, a, b) {
  const TINY = 1e-300
  let c = 1
  let d = 1 - ((a + b) * x) / (a + 1)
  if (Math.abs(d) < TINY) d = TINY
  d = 1 / d
  let h = d
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < TINY) d = TINY
    c = 1 + aa / c
    if (Math.abs(c) < TINY) c = TINY
    d = 1 / d
    h *= d * c
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1))
    d = 1 + aa * d
    if (Math.abs(d) < TINY) d = TINY
    c = 1 + aa / c
    if (Math.abs(c) < TINY) c = TINY
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  return h
}

/** Regularized incomplete beta I_x(a, b). */
export function incBeta(x, a, b) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const front = Math.exp(
    lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  )
  return x < (a + 1) / (a + b + 2)
    ? (front * betaCF(x, a, b)) / a
    : 1 - (front * betaCF(1 - x, b, a)) / b
}

/** Standard normal CDF (Hart 1968, double precision). */
export function normCdf(x) {
  const ax = Math.abs(x)
  let c
  if (ax > 37) c = 0
  else {
    const e = Math.exp((-ax * ax) / 2)
    if (ax < 7.07106781186547) {
      let b = 3.52624965998911e-2 * ax + 0.700383064443688
      b = b * ax + 6.37396220353165
      b = b * ax + 33.912866078383
      b = b * ax + 112.079291497871
      b = b * ax + 221.213596169931
      b = b * ax + 220.206867912376
      c = e * b
      b = 8.83883476483184e-2 * ax + 1.75566716318264
      b = b * ax + 16.064177579207
      b = b * ax + 86.7807322029461
      b = b * ax + 296.564248779674
      b = b * ax + 637.333633378831
      b = b * ax + 793.826512519948
      b = b * ax + 440.413735824752
      c /= b
    } else {
      let b = ax + 0.65
      b = ax + 4 / b
      b = ax + 3 / b
      b = ax + 2 / b
      b = ax + 1 / b
      c = e / b / 2.506628274631
    }
  }
  return x > 0 ? 1 - c : c
}

/** Two-sided p of Student's t. */
export function tTwoSided(t, df) {
  return incBeta(df / (df + t * t), df / 2, 0.5)
}

/** Upper tail of F(df1, df2). */
export function fUpper(f, df1, df2) {
  if (!(f > 0)) return 1
  return incBeta(df2 / (df2 + df1 * f), df2 / 2, df1 / 2)
}

// studentized range, as R's ptukey
const XLEG = [
  0.98156063424671925069, 0.90411725637047485668, 0.76990267419430468704,
  0.5873179542866174473, 0.36783149899818019375, 0.12523340851146891547,
]
const ALEG = [
  0.04717533638651182719, 0.10693932599531843096, 0.16007832854334622633,
  0.20316742672306592175, 0.23349253653835480876, 0.249147045813402785,
]
function wprob(w, rr, cc) {
  const qsqz = w * 0.5
  if (qsqz >= 8) return 1
  let prW = 2 * normCdf(qsqz) - 1
  prW = prW >= 1 ? 1 : prW ** cc
  const wincr = w > 3 ? 2 : 3
  let blb = qsqz
  const binc = (8 - qsqz) / wincr
  let bub = blb + binc
  let einsum = 0
  const cc1 = cc - 1
  for (let wi = 1; wi <= wincr; wi++) {
    let elsum = 0
    const a = 0.5 * (bub + blb)
    const b = 0.5 * (bub - blb)
    for (let jj = 1; jj <= 12; jj++) {
      let j
      let xx
      if (6 < jj) {
        j = 12 - jj + 1
        xx = XLEG[j - 1]
      } else {
        j = jj
        xx = -XLEG[j - 1]
      }
      const ac = a + b * xx
      const qexpo = ac * ac
      if (qexpo > 60) break
      const pplus = 2 * normCdf(ac)
      const pminus = 2 * normCdf(ac - w)
      let rinsum = pplus * 0.5 - pminus * 0.5
      if (rinsum >= Math.exp(-30 / cc1)) {
        rinsum = ALEG[j - 1] * Math.exp(-(0.5 * qexpo)) * rinsum ** cc1
        elsum += rinsum
      }
    }
    elsum *= (2 * b * cc) / Math.sqrt(2 * Math.PI)
    einsum += elsum
    blb = bub
    bub += binc
  }
  prW += einsum
  if (prW <= Math.exp(-30 / rr)) return 0
  prW = prW ** rr
  return prW >= 1 ? 1 : prW
}

const XLEGQ = [
  0.989400934991649932596, 0.94457502307323257608, 0.86563120238783174388,
  0.755404408355003033895, 0.617876244402643748447, 0.458016777657227386342,
  0.28160355077925891323, 0.0950125098376374401853,
]
const ALEGQ = [
  0.0271524594117540948518, 0.0622535239386478928628, 0.0951585116824927848099,
  0.124628971255533872052, 0.149595988816576732082, 0.169156519395002538189,
  0.182603415044923588867, 0.189450610455068496285,
]

/** CDF of the studentized range for nmeans groups and df degrees of freedom. */
export function ptukey(q, nmeans, df) {
  if (!(q > 0)) return 0
  if (df < 2 || nmeans < 2) return NaN
  if (df > 25000) return wprob(q, 1, nmeans)
  const f2 = df * 0.5
  let f2lf = f2 * Math.log(df) - df * Math.LN2 - lnGamma(f2)
  const f21 = f2 - 1
  const ff4 = df * 0.25
  const ulen = df <= 100 ? 1 : df <= 800 ? 0.5 : df <= 5000 ? 0.25 : 0.125
  f2lf += Math.log(ulen)
  let ans = 0
  for (let i = 1; i <= 50; i++) {
    let otsum = 0
    const twa1 = (2 * i - 1) * ulen
    for (let jj = 1; jj <= 16; jj++) {
      let j
      let t1
      if (8 < jj) {
        j = jj - 8 - 1
        t1 = f2lf + f21 * Math.log(twa1 + XLEGQ[j] * ulen) - (XLEGQ[j] * ulen + twa1) * ff4
      } else {
        j = jj - 1
        t1 = f2lf + f21 * Math.log(twa1 - XLEGQ[j] * ulen) + (XLEGQ[j] * ulen - twa1) * ff4
      }
      if (t1 >= -30) {
        const qsqz =
          8 < jj
            ? q * Math.sqrt((XLEGQ[j] * ulen + twa1) * 0.5)
            : q * Math.sqrt((-(XLEGQ[j] * ulen) + twa1) * 0.5)
        otsum += wprob(qsqz, 1, nmeans) * ALEGQ[j] * Math.exp(t1)
      }
    }
    if (i * ulen >= 1 && otsum <= 1e-14) break
    ans += otsum
  }
  return ans > 1 ? 1 : ans
}

/** Welch's t test (unequal variances), two-sided. */
export function welch(a, b) {
  const A = summarize(a)
  const B = summarize(b)
  if (A.n < 2 || B.n < 2) return { t: NaN, df: NaN, p: NaN }
  const va = (A.sd * A.sd) / A.n
  const vb = (B.sd * B.sd) / B.n
  const t = (A.mean - B.mean) / Math.sqrt(va + vb)
  const df = (va + vb) ** 2 / ((va * va) / (A.n - 1) + (vb * vb) / (B.n - 1))
  return { t, df, p: va + vb > 0 ? tTwoSided(t, df) : NaN }
}

/** One-way ANOVA. @param groups arrays of numbers */
export function anova(groups) {
  const s = groups.map(summarize).filter((g) => g.n > 0)
  const N = s.reduce((a, g) => a + g.n, 0)
  const k = s.length
  const grand = s.reduce((a, g) => a + g.mean * g.n, 0) / N
  const ssb = s.reduce((a, g) => a + g.n * (g.mean - grand) ** 2, 0)
  const ssw = s.reduce((a, g) => a + (g.n > 1 ? (g.n - 1) * g.sd * g.sd : 0), 0)
  const df1 = k - 1
  const df2 = N - k
  const mse = ssw / df2
  const F = ssb / df1 / mse
  return { F, df1, df2, mse, p: df2 > 0 && mse > 0 ? fUpper(F, df1, df2) : NaN }
}

/** Tukey-Kramer comparisons of every pair. */
export function tukey(groups) {
  const s = groups.map(summarize)
  const { df2, mse } = anova(groups)
  const out = []
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j < s.length; j++) {
      const se = Math.sqrt((mse / 2) * (1 / s[i].n + 1 / s[j].n))
      const q = Math.abs(s[i].mean - s[j].mean) / se
      const p = Number.isFinite(q) ? Math.max(0, Math.min(1, 1 - ptukey(q, s.length, df2))) : NaN
      out.push({ a: i, b: j, diff: s[j].mean - s[i].mean, p })
    }
  }
  return out
}

function simpson(lo, hi, steps, f) {
  const h = (hi - lo) / steps
  let sum = f(lo) + f(hi)
  for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * f(lo + i * h)
  return (sum * h) / 3
}

/**
 * Probability that every |T_i| < d for Dunnett's multivariate t, whose
 * correlations are lambda_i * lambda_j, with df degrees of freedom.
 */
function dunnettCdf(d, lambdas, df) {
  const inner = (s) =>
    simpson(-8, 8, 160, (z) => {
      let prod = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)
      for (const l of lambdas) {
        const r = Math.sqrt(1 - l * l)
        prod *= normCdf((d * s - l * z) / r) - normCdf((-d * s - l * z) / r)
      }
      return prod
    })
  if (df > 5000) return inner(1)
  // density of S = sqrt(chi2_df / df)
  const logC = (df / 2) * Math.log(df) - lnGamma(df / 2) - (df / 2 - 1) * Math.LN2
  const dens = (s) => Math.exp(logC + (df - 1) * Math.log(s) - (df * s * s) / 2)
  const hi = 1 + 12 / Math.sqrt(df)
  return simpson(0, hi, 240, (s) => (s <= 0 ? 0 : dens(s) * inner(s)))
}

/** Dunnett's comparisons of every group against the first one (control). */
export function dunnett(groups) {
  const s = groups.map(summarize)
  const { df2, mse } = anova(groups)
  const n0 = s[0].n
  const lambdas = s.slice(1).map((g) => Math.sqrt(g.n / (n0 + g.n)))
  return s.slice(1).map((g, i) => {
    const t = (g.mean - s[0].mean) / Math.sqrt(mse * (1 / g.n + 1 / n0))
    const p = Number.isFinite(t)
      ? Math.max(0, Math.min(1, 1 - dunnettCdf(Math.abs(t), lambdas, df2)))
      : NaN
    return { a: 0, b: i + 1, diff: g.mean - s[0].mean, p }
  })
}

export function stars(p) {
  if (!Number.isFinite(p)) return ''
  return p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : 'ns'
}

/**
 * The comparisons to mark on a chart.
 * @param {{name: any, values: number[]}[]} groups  in the order drawn
 * @param {'auto'|'control'} mode  auto: Welch for two groups, ANOVA + Tukey for
 *   more; control: every group against the first (Dunnett; Welch for two)
 * @returns {{test: string, anova: object|null, pairs: {a, b, diff, p}[]}}
 *   a and b index the groups given
 */
export function significance(groups, mode = 'auto') {
  const usable = groups.filter((g) => summarize(g.values).n >= 2)
  if (usable.length < 2) return { test: 'none', anova: null, pairs: [] }
  const values = usable.map((g) => g.values)
  const index = (g) => groups.indexOf(g)
  if (usable.length === 2) {
    const w = welch(values[0], values[1])
    const diff = summarize(values[1]).mean - summarize(values[0]).mean
    return {
      test: 'welch',
      anova: null,
      pairs: [{ a: index(usable[0]), b: index(usable[1]), diff, p: w.p, t: w.t, df: w.df }],
    }
  }
  const raw = mode === 'control' ? dunnett(values) : tukey(values)
  const pairs = raw.map((r) => ({ ...r, a: index(usable[r.a]), b: index(usable[r.b]) }))
  return { test: mode === 'control' ? 'dunnett' : 'tukey', anova: anova(values), pairs }
}
