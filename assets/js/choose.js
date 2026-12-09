/* "Which method do I use?": a decision guide and a recognition drill (choose.html). */
(function () {
  'use strict';
  const tree = document.querySelector('#chooser'), drill = document.querySelector('#which-drill');
  if (!tree && !drill) return;
  const C = window.Course, render = el => C && C.renderMath && C.renderMath(el);
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const M = t => `<span class="math">${t}</span>`;
  const ZT = ['tables.html#normal', 'standard normal table'], TT = ['tables.html#t-table', 't table'], XT = ['tables.html#chi-table', 'chi-squared table'];

  const METHODS = {
    /* ---------- probability models (Chapters 3 and 4) ---------- */
    bin: { grp: 'model', name: 'Binomial distribution', link: 'module-3.html#binomial',
      formula: 'b(x;n,p)=\\binom{n}{x}p^x(1-p)^{n-x}', mv: 'E(X)=np,\\ \\text{Var}(X)=np(1-p)',
      cond: 'A fixed number n of trials, each a success or a failure, independent, with the same P(success) = p on every trial. X = number of successes.',
      soft: 'R: dbinom(x, n, p), pbinom(x, n, p) · Python: binom.pmf(x, n, p), binom.cdf(x, n, p)' },
    hyper: { grp: 'model', name: 'Hypergeometric distribution', link: 'module-3.html#hypergeometric',
      formula: 'h(x;n,M,N)=\\dfrac{\\binom{M}{x}\\binom{N-M}{n-x}}{\\binom{N}{n}}', mv: 'E(X)=n\\dfrac{M}{N}',
      cond: 'Sampling without replacement from a population of N items with exactly M successes; the sample of n is chosen at random. X = number of successes in the sample.',
      soft: 'R: dhyper(x, M, N - M, n) · Python: hypergeom.pmf(x, N, M, n)' },
    nb: { grp: 'model', name: 'Negative binomial distribution', link: 'module-3.html#negbin',
      formula: 'nb(x;r,p)=\\binom{x+r-1}{r-1}p^r(1-p)^x', mv: 'E(X)=\\dfrac{r(1-p)}{p},\\ \\text{Var}(X)=\\dfrac{r(1-p)}{p^2}',
      cond: 'Independent trials with the same success probability p, repeated until a fixed number r of successes. X = number of failures before the rth success.',
      soft: 'R: dnbinom(x, size = r, prob = p) · Python: nbinom.pmf(x, r, p)' },
    pois: { grp: 'model', name: 'Poisson distribution', link: 'module-3.html#poisson',
      formula: 'p(x;\\mu)=\\dfrac{e^{-\\mu}\\mu^x}{x!}', mv: 'E(X)=\\text{Var}(X)=\\mu',
      cond: 'Counts of events in a fixed interval of time or space, when events occur one at a time, independently, at a roughly constant average rate. It also approximates a binomial when n > 50 and np < 5 (use μ = np).',
      soft: 'R: dpois(x, mu), ppois(x, mu) · Python: poisson.pmf(x, mu), poisson.cdf(x, mu)' },
    unif: { grp: 'model', name: 'Uniform distribution', link: 'module-4.html#uniform',
      formula: 'f(x;A,B)=\\dfrac{1}{B-A},\\ A\\le x\\le B', mv: 'E(X)=\\dfrac{A+B}{2},\\ \\text{Var}(X)=\\dfrac{(B-A)^2}{12}',
      cond: 'A continuous X for which every value in the interval [A, B] is equally likely: the density is flat.',
      soft: 'R: punif(x, A, B) · Python: uniform.cdf(x, loc = A, scale = B - A)' },
    norm: { grp: 'model', name: 'Normal distribution', link: 'module-4.html#normal',
      formula: 'z=\\dfrac{x-\\mu}{\\sigma}', mv: 'E(X)=\\mu,\\ \\text{Var}(X)=\\sigma^2',
      cond: 'A continuous X with a symmetric, bell-shaped density described by its mean μ and standard deviation σ. Standardize, round z to two decimals, and read the table.', table: ZT,
      soft: 'R: pnorm(x, mu, sigma) · Python: norm.cdf(x, mu, sigma)' },
    exp: { grp: 'model', name: 'Exponential distribution', link: 'module-4.html#exponential',
      formula: 'F(x)=1-e^{-\\lambda x},\\ x\\ge 0', mv: 'E(X)=\\dfrac1\\lambda,\\ \\text{Var}(X)=\\dfrac1{\\lambda^2}',
      cond: 'A continuous waiting time or lifetime with rate λ that is memoryless: P(X > s + t | X > s) = P(X > t).',
      soft: 'R: pexp(x, rate = lambda) · Python: expon.cdf(x, scale = 1 / lambda)' },
    gamma: { grp: 'model', name: 'Gamma distribution', link: 'module-4.html#gamma',
      formula: 'f(x;\\alpha,\\beta)=\\dfrac{1}{\\beta^\\alpha\\Gamma(\\alpha)}x^{\\alpha-1}e^{-x/\\beta},\\ x\\ge 0', mv: 'E(X)=\\alpha\\beta,\\ \\text{Var}(X)=\\alpha\\beta^2',
      cond: 'A positive, right-skewed continuous X with shape α and scale β. The exponential is the special case α = 1.',
      soft: 'R: pgamma(x, shape = alpha, scale = beta) · Python: gamma.cdf(x, a = alpha, scale = beta)' },

    /* ---------- estimators (Chapter 6) ---------- */
    mom: { grp: 'est', name: 'Method of moments', link: 'module-6.html#moments',
      formula: '\\dfrac1n\\sum_{i=1}^n X_i^j=E(X^j),\\ j=1,\\ldots,m',
      cond: 'With m unknown parameters, set the first m sample moments equal to the population moments (written in terms of the parameters) and solve.' },
    mle: { grp: 'est', name: 'Maximum likelihood estimation', link: 'module-6.html#mle',
      formula: 'L(\\theta)=\\prod_{i=1}^n f(x_i;\\theta),\\ \\ell(\\theta)=\\ln L(\\theta),\\ \\ell\'(\\theta)=0',
      cond: 'Write the likelihood L (the joint PMF or PDF of the data as a function of the parameters), take the natural log, set the derivative to 0, and solve.' },
    judge: { grp: 'est', name: 'Judging an estimator: bias, variance, standard error', link: 'module-6.html#unbiased',
      formula: '\\text{Bias}(\\hat\\theta)=E(\\hat\\theta)-\\theta,\\ \\sigma_{\\hat\\theta}=\\sqrt{\\text{Var}(\\hat\\theta)}',
      cond: 'Unbiased means E(θ̂) = θ. Among unbiased estimators, the one with the smallest variance (the smallest standard error) is the MVUE.' },

    /* ---------- confidence intervals (Chapter 7) ---------- */
    zci: { grp: 'infer', name: 'z interval for μ (σ known)', link: 'module-7.html#z-interval',
      formula: '\\bar x\\pm z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n}', cond: 'A random sample, σ known, and a normal population (any n) or n > 40.',
      crit: `${M('z_{\\alpha/2}')}: 1.645, 1.960, 2.576 for 90%, 95%, 99% confidence.`, table: ZT,
      soft: 'R: xbar + c(-1, 1) * qnorm(1 - a/2) * sigma / sqrt(n) · Python: norm.ppf(1 - a/2)',
      say: 'We are C% confident that the population mean is between … and ….' },
    lzci: { grp: 'infer', name: 'Large-sample z interval for μ (σ unknown, n > 40)', link: 'module-7.html#large-sample',
      formula: '\\bar x\\pm z_{\\alpha/2}\\dfrac{s}{\\sqrt n}', cond: 'A random sample, σ unknown, and n > 40 (course rule). The confidence level is approximate.',
      crit: `${M('z_{\\alpha/2}')}: 1.645, 1.960, 2.576 for 90%, 95%, 99% confidence.`, table: ZT,
      soft: 'R: xbar + c(-1, 1) * qnorm(1 - a/2) * s / sqrt(n) · Python: norm.ppf(1 - a/2)',
      say: 'We are C% confident that the population mean is between … and ….' },
    tci: { grp: 'infer', name: 't interval for μ (σ unknown, n ≤ 40)', link: 'module-7.html#t-interval',
      formula: '\\bar x\\pm t_{\\alpha/2,\\,n-1}\\dfrac{s}{\\sqrt n}', cond: 'A random sample from a normal (or at least symmetric, unimodal) population, σ unknown, n ≤ 40.',
      crit: `${M('t_{\\alpha/2,\\,n-1}')}: t table, row df = n − 1 exactly, area ${M('\\alpha/2')} to the right.`, table: TT,
      soft: 'R: t.test(x, conf.level = C)$conf.int · Python: t.interval(C, n - 1, loc = xbar, scale = s / sqrt(n))',
      say: 'We are C% confident that the population mean is between … and ….' },
    wald: { grp: 'infer', name: 'Wald interval for p', link: 'module-7.html#proportion',
      formula: '\\hat p\\pm z_{\\alpha/2}\\sqrt{\\dfrac{\\hat p(1-\\hat p)}{n}}', cond: 'A random sample with at least 10 successes and at least 10 failures: n p̂ ≥ 10 and n(1 − p̂) ≥ 10. This is the course default for a proportion.',
      crit: `${M('z_{\\alpha/2}')}: 1.645, 1.960, 2.576 for 90%, 95%, 99% confidence.`, table: ZT,
      soft: 'R: phat + c(-1, 1) * qnorm(1 - a/2) * sqrt(phat * (1 - phat) / n) · Python: proportion_confint(x, n, alpha = a, method = "normal")',
      say: 'We are C% confident that the population proportion is between … and ….' },
    wilson: { grp: 'infer', name: 'Score (Wilson) interval for p', link: 'module-7.html#wilson',
      formula: '\\tilde p=\\dfrac{\\hat p+\\frac{z^2}{2n}}{1+\\frac{z^2}{n}},\\quad \\tilde p\\pm\\dfrac{z\\sqrt{\\frac{\\hat p(1-\\hat p)}{n}+\\frac{z^2}{4n^2}}}{1+\\frac{z^2}{n}}',
      cond: 'A random sample when the Wald conditions fail: small n, or p̂ near 0 or 1 (fewer than 10 successes or fewer than 10 failures). It works well for small and moderate n and stays inside [0, 1].',
      crit: `${M('z=z_{\\alpha/2}')}: 1.645, 1.960, 2.576 for 90%, 95%, 99% confidence.`, table: ZT,
      soft: 'R: prop.test(x, n, correct = FALSE)$conf.int · Python: proportion_confint(x, n, alpha = a, method = "wilson")',
      say: 'We are C% confident that the population proportion is between … and ….' },
    chici: { grp: 'infer', name: 'Chi-squared interval for σ² and σ', link: 'module-7.html#variance',
      formula: '\\dfrac{(n-1)s^2}{\\chi^2_{\\alpha/2,\\,n-1}}<\\sigma^2<\\dfrac{(n-1)s^2}{\\chi^2_{1-\\alpha/2,\\,n-1}}',
      cond: 'A random sample from a normal population. Take square roots of both endpoints for σ.',
      crit: `${M('\\chi^2_{\\alpha/2,\\,n-1}')} and ${M('\\chi^2_{1-\\alpha/2,\\,n-1}')}, each with area to the right. The larger critical value goes with the lower endpoint.`, table: XT,
      soft: 'R: (n - 1) * s^2 / qchisq(c(1 - a/2, a/2), n - 1) · Python: chi2.ppf(1 - a/2, n - 1), chi2.ppf(a/2, n - 1)',
      say: 'We are C% confident that the population variance (or standard deviation) is between … and ….' },

    /* ---------- hypothesis tests (Chapter 8) ---------- */
    ztest: { grp: 'infer', name: 'z test for μ (σ known)', link: 'module-8.html#z-test',
      formula: 'z=\\dfrac{\\bar x-\\mu_0}{\\sigma/\\sqrt n}', cond: 'A random sample from a normal population with σ known; any n.',
      crit: `${M('z_\\alpha')} (one-sided): 1.282, 1.645, 2.326 for α = 0.10, 0.05, 0.01. ${M('z_{\\alpha/2}')} (two-sided): 1.645, 1.960, 2.576 for α = 0.10, 0.05, 0.01.`,
      pv: 'Normal table: P(Z > z), P(Z < z), or 2P(Z > |z|), with z rounded to two decimals. Software does not round z. Reject H₀ if the p-value < α.', table: ZT,
      soft: 'R: pnorm(z), 1 - pnorm(z), 2 * pnorm(-abs(z)) · Python: norm.sf(z), norm.cdf(z)',
      say: 'There is / is not sufficient evidence at the α level that the mean is greater than / less than / different from μ₀.' },
    lztest: { grp: 'infer', name: 'Large-sample z test for μ (σ unknown, n > 40)', link: 'module-8.html#large-z',
      formula: 'z=\\dfrac{\\bar x-\\mu_0}{s/\\sqrt n}', cond: 'A random sample, σ unknown, and n > 40 (course rule).',
      crit: `${M('z_\\alpha')} (one-sided): 1.282, 1.645, 2.326 for α = 0.10, 0.05, 0.01. ${M('z_{\\alpha/2}')} (two-sided): 1.645, 1.960, 2.576 for α = 0.10, 0.05, 0.01.`,
      pv: 'Normal table: P(Z > z), P(Z < z), or 2P(Z > |z|). Reject H₀ if the p-value < α.', table: ZT,
      soft: 'R: pnorm(z), 1 - pnorm(z), 2 * pnorm(-abs(z)) · Python: norm.sf(z), norm.cdf(z)',
      say: 'There is / is not sufficient evidence at the α level that the mean is greater than / less than / different from μ₀.' },
    ttest: { grp: 'infer', name: 't test for μ (σ unknown, n ≤ 40)', link: 'module-8.html#t-test',
      formula: 't=\\dfrac{\\bar x-\\mu_0}{s/\\sqrt n},\\ \\text{df}=n-1', cond: 'A random sample from a normal population with σ unknown; n need not be large.',
      crit: `${M('t_{\\alpha,\\,n-1}')} (one-sided) or ${M('t_{\\alpha/2,\\,n-1}')} (two-sided): t table, row df = n − 1 exactly.`,
      pv: 'The t table only brackets the p-value between two column areas (double them for ≠); software gives the exact value. Reject H₀ if the p-value < α.', table: TT,
      soft: 'R: t.test(x, mu = mu0, alternative = "less") · Python: ttest_1samp(x, mu0, alternative = "less")',
      say: 'There is / is not sufficient evidence at the α level that the mean is greater than / less than / different from μ₀.' },
    ptest: { grp: 'infer', name: 'z test for a proportion p', link: 'module-8.html#p-test',
      formula: 'z=\\dfrac{\\hat p-p_0}{\\sqrt{p_0(1-p_0)/n}}', cond: 'A random sample of successes and failures, with np₀ ≥ 10 and n(1 − p₀) ≥ 10 (use the null value p₀, not p̂).',
      crit: `${M('z_\\alpha')} (one-sided): 1.282, 1.645, 2.326 for α = 0.10, 0.05, 0.01. ${M('z_{\\alpha/2}')} (two-sided): 1.645, 1.960, 2.576 for α = 0.10, 0.05, 0.01.`,
      pv: 'Normal table: P(Z > z), P(Z < z), or 2P(Z > |z|). Reject H₀ if the p-value < α.', table: ZT,
      soft: 'R: prop.test(x, n, p = p0, correct = FALSE) · Python: proportions_ztest(x, n, p0, prop_var = p0)',
      say: 'There is / is not sufficient evidence at the α level that the proportion is greater than / less than / different from p₀.' },

    /* ---------- sample size for a test (Chapter 8) ---------- */
    powern: { grp: 'size', name: 'Sample size for a target power', link: 'power.html',
      formula: '\\text{power}=1-\\beta',
      cond: 'Choose α, the smallest difference from μ₀ worth detecting, and σ (or a planning value of s). The power calculator finds the smallest n that reaches the target power. Use software, not hand calculation.',
      soft: 'R: power.t.test(power = 0.80, delta = d, sd = s, sig.level = a, type = "one.sample") · Python: TTestPower().solve_power(effect_size = d / s, alpha = a, power = 0.80)' }
  };
  const DIRS = { gt: 'Hₐ: greater than (>)', lt: 'Hₐ: less than (<)', ne: 'Hₐ: different from (≠)' };
  const TESTS = ['ztest', 'lztest', 'ttest', 'ptest'];

  /* ---------- decision tree ---------- */
  if (tree) {
    const state = {};
    const Q = [
      { key: 'task', q: 'What are you trying to do?', opts: [
        ['model', 'Choose a probability model for a random variable X', 'Chapters 3 and 4.'],
        ['est', 'Build or judge a point estimator of a parameter', 'Chapter 6.'],
        ['infer', 'Give plausible values for a parameter, or test a claim about it', 'Chapters 7 and 8.'],
        ['size', 'Decide how many observations a test needs', 'That is a power question, answered with software.']] },
      { key: 'xtype', when: s => s.task === 'model', q: 'What does X record?', opts: [
        ['count', 'A count: a number of successes or of events (0, 1, 2, …)', 'X is discrete, so probabilities come from a PMF.'],
        ['cont', 'A measured quantity that can take any value in an interval', 'X is continuous, so probabilities are areas under a density.']] },
      { key: 'cnt', when: s => s.task === 'model' && s.xtype === 'count', q: 'How does the count arise?', opts: [
        ['bin', 'A fixed number n of independent trials, each a success or a failure, with the same success probability', 'Binomial.'],
        ['hyper', 'A sample taken without replacement from a finite population that has exactly M successes', 'Hypergeometric.'],
        ['nb', 'Independent trials repeated until the rth success, counting the failures', 'Negative binomial.'],
        ['pois', 'Events that occur one at a time, independently, at a constant average rate in an interval of time or space', 'Poisson.']] },
      { key: 'cts', when: s => s.task === 'model' && s.xtype === 'cont', q: 'What does the density look like?', opts: [
        ['unif', 'Flat: every value between A and B is equally likely', 'Uniform.'],
        ['norm', 'Symmetric and bell-shaped, described by a mean μ and standard deviation σ', 'Normal.'],
        ['exp', 'A waiting time or lifetime that does not remember how long it has already lasted', 'Exponential.'],
        ['gamma', 'Positive and right-skewed, given by a gamma density with shape α and scale β', 'Gamma. The exponential is the case α = 1.']] },
      { key: 'job', when: s => s.task === 'est', q: 'Which job is it?', opts: [
        ['mom', 'Write population moments in terms of the parameters, set them equal to the sample moments, and solve', 'Method of moments.'],
        ['mle', 'Find the parameter value that makes the observed data most plausible (maximize the likelihood)', 'Maximum likelihood.'],
        ['judge', 'Compare estimators, or decide whether one is biased or precise enough', 'Bias, variance, and standard error.']] },
      { key: 'par', when: s => s.task === 'infer', q: 'Which parameter is the question about?', opts: [
        ['mean', 'A mean μ: each observation is a measured number', 'A mean problem.'],
        ['prop', 'A proportion p: each observation is a success or a failure', 'A proportion problem.'],
        ['var', 'A variance σ² or a standard deviation σ (the spread)', 'A spread problem.']] },
      { key: 'goal', when: s => s.task === 'infer' && s.par !== 'var', q: 'What does the question want?', opts: [
        ['ci', 'A range of plausible values (“estimate”, “with 95% confidence”)', 'A confidence interval.'],
        ['test', 'A verdict on a claim about one specific value (“is there evidence that…”)', 'A hypothesis test.']] },
      { key: 'dir', when: s => s.goal === 'test', q: 'Which way does the claim you are looking for evidence of point?', opts: [
        ['gt', 'More than, increased, higher, exceeds', 'Hₐ uses >.'],
        ['lt', 'Less than, decreased, lower, fewer (or a claim of “at least” that you doubt)', 'Hₐ uses <.'],
        ['ne', 'Different from, changed, is not', 'Hₐ uses ≠.']] },
      { key: 'sig', when: s => s.par === 'mean', q: 'Is the population standard deviation σ known?', opts: [
        ['known', 'Yes: σ is given, not computed from the data', 'Use z.'],
        ['unknown', 'No: only the sample standard deviation s is available', 'Next, check the sample size.']] },
      { key: 'size', when: s => s.par === 'mean' && s.sig === 'unknown', q: 'How large is the sample?', opts: [
        ['large', 'n > 40', 'Large-sample z, using s in place of σ.'],
        ['small', 'n ≤ 40, from a normal (or symmetric, unimodal) population', 'The t distribution with df = n − 1.']] },
      { key: 'cnd', when: s => s.par === 'prop' && s.goal === 'ci', q: 'Does the sample have at least 10 successes and at least 10 failures?', opts: [
        ['yes', 'Yes: n p̂ ≥ 10 and n(1 − p̂) ≥ 10', 'The Wald interval, the course default.'],
        ['no', 'No: fewer than 10 successes, or fewer than 10 failures', 'The score (Wilson) interval.']] }
    ];
    const methodKey = s => {
      if (s.task === 'model') return s.xtype === 'count' ? s.cnt : s.cts;
      if (s.task === 'est') return s.job;
      if (s.task === 'size') return 'powern';
      if (s.par === 'var') return 'chici';
      if (s.par === 'prop') return s.goal === 'test' ? 'ptest' : (s.cnd === 'yes' ? 'wald' : 'wilson');
      const pre = s.sig === 'known' ? 'z' : s.size === 'large' ? 'lz' : 't';
      return pre + (s.goal === 'ci' ? 'ci' : 'test');
    };
    function facts(m) {
      const rows = [['Use it when', m.cond]];
      if (m.mv) rows.push(['Mean and variance', M(m.mv)]);
      if (m.crit) rows.push(['Critical value', m.crit]);
      if (m.pv) rows.push(['p-value', m.pv]);
      if (m.table) rows.push(['Table', `<a href="${m.table[0]}">${m.table[1]}</a>`]);
      if (m.soft) rows.push(['Software', `<code class="no-mathify">${m.soft}</code>`]);
      if (m.say) rows.push(['Conclusion', m.say]);
      return `<dl class="chooser-facts">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
    }
    function draw() {
      const qs = Q.filter(x => !x.when || x.when(state));
      let html = '<ol class="chooser-steps">';
      for (const x of qs) {
        const ans = state[x.key];
        html += `<li class="chooser-q ${ans ? 'done' : ''}"><fieldset><legend>${x.q}</legend><div class="chooser-opts">${x.opts.map(([v, label]) => `<button type="button" data-k="${x.key}" data-v="${v}" aria-pressed="${ans === v}">${label}</button>`).join('')}</div>${ans ? `<p class="small chooser-note">${x.opts.find(o => o[0] === ans)[2]}</p>` : ''}</fieldset></li>`;
        if (!ans) break;
      }
      html += '</ol>';
      const done = qs.every(x => state[x.key]);
      if (done) {
        const m = METHODS[methodKey(state)];
        const d = state.dir;
        html += `<div class="chooser-result" role="status"><div class="eyebrow">Use this method</div><h3>${m.name}</h3>${d ? `<p><strong>${DIRS[d]}</strong>. Rejection region: ${d === 'gt' ? 'TS ≥ critical value' : d === 'lt' ? 'TS ≤ −critical value' : '|TS| ≥ critical value'}. p-value: ${d === 'gt' ? 'the area to the right of TS' : d === 'lt' ? 'the area to the left of TS' : 'twice the area beyond |TS|'}. Either method gives the same decision.</p>` : ''}<div class="formula"><span class="math">${m.formula}</span></div>${facts(m)}<p><a href="${m.link}">Read this method in the notes →</a> · <button type="button" class="link-button" data-reset>Start over</button></p></div>`;
      }
      tree.innerHTML = html; render(tree);
    }
    tree.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-reset')) { for (const k in state) delete state[k]; draw(); tree.querySelector('button').focus(); return; }
      const k = b.dataset.k, i = Q.findIndex(x => x.key === k);
      state[k] = b.dataset.v; Q.slice(i + 1).forEach(x => delete state[x.key]);
      draw();
      const next = tree.querySelector('.chooser-q:not(.done) button') || tree.querySelector('.chooser-result h3');
      if (next) { if (next.tagName === 'H3') next.setAttribute('tabindex', '-1'); next.focus({ preventScroll: false }); }
    });
    draw();
  }

  /* ---------- recognition drill (every scenario is hypothetical) ---------- */
  const word = d => d === 'gt' ? 'greater than' : d === 'lt' ? 'less than' : 'different from';
  const ord = r => r + (r === 3 ? 'rd' : 'th');
  const conf = () => pick([90, 95, 99]);
  const SCEN = [
    // probability models
    () => ({ g: 'model', m: 'bin', t: `A quiz has ${int(8, 20)} multiple-choice questions with 4 options each. A student guesses every answer independently. Let X be the number answered correctly.`, why: 'A fixed number of independent trials, each right or wrong, with the same success probability 0.25 on every trial.' }),
    () => ({ g: 'model', m: 'bin', t: `Each of ${int(10, 20)} randomly chosen customers independently buys a warranty with probability ${pick([0.2, 0.3, 0.4])}. Let X be the number of customers who buy one.`, why: 'A fixed number of independent yes/no trials with the same success probability.' }),
    () => ({ g: 'model', m: 'hyper', t: `A box holds ${int(20, 40)} chips, ${int(6, 12)} of them defective. An inspector draws ${int(5, 8)} chips at random without replacement. Let X be the number of defective chips drawn.`, why: 'Sampling without replacement from a small finite population with a known number of successes.' }),
    () => ({ g: 'model', m: 'hyper', t: `A committee of ${int(4, 6)} is chosen at random from a club of ${int(15, 30)} members, ${int(5, 9)} of whom are seniors. Let X be the number of seniors on the committee.`, why: 'Members are chosen without replacement from a finite population with a known number of seniors.' }),
    () => { const r = int(3, 5); return { g: 'model', m: 'nb', t: `A player makes each free throw independently with probability ${pick([0.6, 0.7, 0.8])}. Let X be the number of misses before her ${ord(r)} made shot.`, why: 'Independent trials continue until a fixed number r of successes; X counts the failures.' }; },
    () => { const r = int(2, 4); return { g: 'model', m: 'nb', t: `Applicants are interviewed one after another, and each is independently hired with probability 0.3. The search stops once ${r} people have been hired. Let X be the number of applicants who were not hired.`, why: 'Trials repeat until a fixed number of successes (hires); X counts the failures.' }; },
    () => ({ g: 'model', m: 'pois', t: `Calls reach a help desk independently at an average rate of ${pick([2.5, 3, 4.5])} per hour. Let X be the number of calls in a randomly chosen hour.`, why: 'A count of events in a fixed interval, occurring independently at a constant average rate.' }),
    () => ({ g: 'model', m: 'pois', t: `A highway averages ${pick([1.5, 2.2, 3])} potholes per mile, occurring independently along the road. Let X be the number of potholes in a randomly chosen mile.`, why: 'A count of events in a fixed length of space, at a constant average rate.' }),
    () => { const a = int(0, 5); return { g: 'model', m: 'unif', t: `A random number generator returns a value that is equally likely to fall anywhere between ${a} and ${a + int(5, 15)}. Let X be the value returned.`, why: 'Every value in an interval is equally likely, so the density is flat.' }; },
    () => ({ g: 'model', m: 'unif', t: `A delivery is promised for some time between 1:00 p.m. and 3:00 p.m., and every moment in that window is equally likely. Let X be the arrival time.`, why: 'Every moment in the window is equally likely: a flat density.' }),
    () => ({ g: 'model', m: 'norm', t: `Fill weights of cereal boxes are symmetric and bell-shaped with mean ${pick([12, 16, 18])} oz and standard deviation ${pick([0.2, 0.3, 0.5])} oz. Let X be the weight of one randomly chosen box.`, why: 'A continuous, symmetric, bell-shaped measurement described by μ and σ.' }),
    () => ({ g: 'model', m: 'norm', t: `Scores on a placement test are normally distributed with mean ${pick([70, 75, 500])} and standard deviation ${pick([8, 10, 100])}. Let X be one student’s score.`, why: 'The problem states a normal distribution with μ and σ.' }),
    () => ({ g: 'model', m: 'exp', t: `Customers reach a counter at a constant average rate of ${pick([2, 3, 4])} per hour, independently. Let X be the time in minutes until the next customer arrives.`, why: 'X is a continuous waiting time until the next event, with a constant rate; the count of arrivals would be Poisson, but the waiting time is exponential.' }),
    () => ({ g: 'model', m: 'exp', t: `A component’s lifetime has no memory: given that it has already lasted ${pick([100, 200, 500])} hours, its remaining lifetime has the same distribution as that of a new component. Let X be the lifetime in hours.`, why: 'A continuous lifetime that does not remember its age is the memoryless exponential.' }),
    () => ({ g: 'model', m: 'gamma', t: `A random variable X has density ${M(`f(x)=\\dfrac{1}{\\beta^{\\alpha}\\Gamma(\\alpha)}x^{\\alpha-1}e^{-x/\\beta},\\ x\\ge 0`)} with α = ${pick([2, 3, 4])} and β = ${pick([1, 2, 5])}.`, why: 'This is the gamma density with shape α and scale β. It is not the exponential, which is the case α = 1.' }),
    // estimators
    () => ({ g: 'est', m: 'mom', t: `To estimate the rate λ of an exponential population, an analyst notes that E(X) = 1/λ, sets 1/λ equal to the sample mean x̄ = ${pick([2.5, 4, 5])}, and solves for λ.`, why: 'Setting a population moment equal to the sample moment and solving is the method of moments.' }),
    () => ({ g: 'est', m: 'mom', t: `An analyst has two unknown parameters. She writes E(X) and E(X²) in terms of them, sets those equal to the average of the ${int(20, 60)} observations and the average of their squares, and solves.`, why: 'Matching the first two sample moments to the population moments is the method of moments.' }),
    () => ({ g: 'est', m: 'mle', t: `An analyst writes the joint density of ${int(10, 40)} observations as a function of the unknown parameter, takes its natural log, sets the derivative equal to zero, and solves.`, why: 'Write the likelihood, take ln, set the derivative to 0: maximum likelihood.' }),
    () => ({ g: 'est', m: 'mle', t: `An analyst chooses the parameter value that makes the observed sample most plausible, meaning the value that maximizes the probability density of the data.`, why: 'The value that makes the data most plausible is the maximum likelihood estimate.' }),
    () => ({ g: 'est', m: 'judge', t: `Two estimators of the same mean μ are both unbiased. One uses all n = ${int(10, 30)} observations and the other uses only the first and last. The analyst compares their variances to decide which to use.`, why: 'Choosing among unbiased estimators by comparing variance (standard error) is judging estimators; the one with the smallest variance is the MVUE.' }),
    () => ({ g: 'est', m: 'judge', t: `A student divides by n instead of n − 1 when computing a sample variance, and asks whether the estimator is unbiased for σ².`, why: 'Whether an estimator’s mean equals the parameter is a question of bias.' }),
    // confidence intervals
    () => ({ g: 'infer', m: 'zci', t: `Weights from a filling process are normally distributed with known σ = ${pick([0.8, 1.2, 2])} g, from years of records. A random sample of ${int(6, 25)} items is weighed. Give a ${conf()}% confidence interval for the mean weight.`, why: 'An interval for a mean with σ known and a normal population: a z interval.' }),
    () => ({ g: 'infer', m: 'lzci', t: `A random sample of ${int(45, 120)} students reports weekly study time; the population σ is not known. Give a ${conf()}% confidence interval for the mean study time.`, why: 'σ is unknown but n > 40, so the large-sample z interval with s applies.' }),
    () => ({ g: 'infer', m: 'tci', t: `A random sample of ${int(8, 25)} measurements comes from a normal population with unknown mean and standard deviation. Find a ${conf()}% confidence interval for the mean.`, why: 'σ is unknown and n ≤ 40 with a normal population, so use t with df = n − 1.' }),
    () => { const n = int(150, 400), x = Math.round(n * pick([30, 40, 50, 60]) / 100); return { g: 'infer', m: 'wald', t: `In a random sample of ${n} voters, ${x} support a proposal. Give a ${conf()}% confidence interval for the proportion of all voters who support it.`, why: `Both the ${x} successes and the ${n - x} failures are at least 10, so the Wald interval is the course default.` }; },
    () => { const n = int(12, 25), x = int(1, 3); return { g: 'infer', m: 'wilson', t: `In a random sample of ${n} circuit boards, ${x} are defective. Give a ${conf()}% confidence interval for the proportion of defective boards.`, why: `Only ${x} defective board${x > 1 ? 's' : ''}, fewer than 10 successes, so the Wald conditions fail and the Wilson interval is the right choice.` }; },
    () => { const n = int(14, 25), f = int(1, 3); return { g: 'infer', m: 'wilson', t: `In a random sample of ${n} patients, ${n - f} respond to a treatment. Give a ${conf()}% confidence interval for the proportion of all patients who respond.`, why: `Only ${f} failure${f > 1 ? 's' : ''}, fewer than 10, so the Wald conditions fail and the Wilson interval is the right choice.` }; },
    () => ({ g: 'infer', m: 'chici', t: `A random sample of ${int(8, 20)} measurements from a normal population is used to find a ${conf()}% confidence interval for the population standard deviation σ.`, why: 'An interval for σ (or σ²) from a normal population uses the chi-squared distribution.' }),
    () => ({ g: 'infer', m: 'chici', t: `A lab wants a ${conf()}% interval for the variance of a normal population, using ${int(8, 20)} measurements.`, why: 'An interval for a variance uses the chi-squared distribution.' }),
    // tests
    () => { const d = pick(['gt', 'lt', 'ne']); return { g: 'infer', m: 'ztest', d, t: `A normal population has known σ = ${pick([0.4, 1.2, 3])}. A random sample of ${int(5, 25)} observations is used to test whether the mean is ${word(d)} ${pick([12, 50, 95, 100])}.`, why: 'A test for a mean with σ known and a normal population: a z test.' }; },
    () => { const d = pick(['gt', 'lt', 'ne']); return { g: 'infer', m: 'lztest', d, t: `A random sample of ${int(45, 150)} observations, with σ unknown, is used to test whether the population mean is ${word(d)} ${pick([30, 72, 500])}.`, why: 'σ is unknown but n > 40, so the large-sample z test with s applies.' }; },
    () => { const d = pick(['gt', 'lt', 'ne']); return { g: 'infer', m: 'ttest', d, t: `A random sample of ${int(6, 25)} measurements from a normal population (σ unknown) is used to test whether the mean is ${word(d)} ${pick([5, 40, 250])}.`, why: 'σ is unknown and n ≤ 40 with a normal population, so use a t test with df = n − 1.' }; },
    () => ({ g: 'infer', m: 'ttest', d: 'lt', t: `A manufacturer claims its batteries last at least ${pick([500, 600])} hours on average. A random sample of ${int(8, 16)} batteries from a normal population (σ unknown) is used to challenge the claim.`, why: '“At least” is the claim being challenged, so H₀: μ = value and Hₐ: μ < value. With σ unknown and n ≤ 40, use t.' }),
    () => { const d = pick(['gt', 'lt', 'ne']), p0 = pick([20, 30, 50, 60, 70]); return { g: 'infer', m: 'ptest', d, t: `A company says ${p0}% of its orders ship on time. In a random sample of ${int(100, 300)} orders, test whether the true proportion is ${word(d)} ${p0}%.`, why: 'Each order is a success or a failure, and the claim is about a proportion: a z test for p.' }; },
    () => ({ g: 'infer', m: 'ptest', d: 'gt', t: `A coin is flipped ${int(100, 300)} times to check whether it lands heads more often than half the time.`, why: 'Heads or tails is a success/failure, and “more often than half” gives Hₐ: p > 0.5.' })
  ];
  const GROUPS = {
    model: { legend: 'Probability model', order: ['bin', 'hyper', 'nb', 'pois', 'unif', 'norm', 'exp', 'gamma'], label: { bin: 'Binomial', hyper: 'Hypergeometric', nb: 'Negative binomial', pois: 'Poisson', unif: 'Uniform', norm: 'Normal', exp: 'Exponential', gamma: 'Gamma' } },
    est: { legend: 'Estimation idea', order: ['mom', 'mle', 'judge'], label: { mom: 'Method of moments', mle: 'Maximum likelihood', judge: 'Judge an estimator (bias, variance)' } },
    infer: { legend: 'Method', order: ['zci', 'lzci', 'tci', 'wald', 'wilson', 'chici', 'ztest', 'lztest', 'ttest', 'ptest'],
      label: { zci: 'z interval, μ (σ known)', lzci: 'z interval, μ (σ unknown, n > 40)', tci: 't interval, μ (n ≤ 40)', wald: 'Wald interval, p', wilson: 'Wilson interval, p', chici: 'χ² interval, σ² or σ', ztest: 'z test, μ (σ known)', lztest: 'z test, μ (σ unknown, n > 40)', ttest: 't test, μ (n ≤ 40)', ptest: 'z test, p' } }
  };
  if (drill) {
    let cur = null, score = { right: 0, total: 0 }, last = -1;
    function next() {
      let k; do { k = Math.floor(Math.random() * SCEN.length); } while (k === last); last = k;
      cur = SCEN[k](); cur.pick = null; cur.dpick = null;
      const G = GROUPS[cur.g];
      drill.innerHTML = `<div class="question"><div class="small muted">Hypothetical scenario ${score.total + 1}${score.total ? ` · ${score.right} of ${score.total} right so far` : ''}</div><p class="drill-text">${cur.t}</p>
        <fieldset class="drill-group"><legend class="small">${G.legend}</legend><div class="drill-opts">${G.order.map(m => `<button type="button" data-m="${m}" aria-pressed="false">${G.label[m]}</button>`).join('')}</div></fieldset>
        <fieldset class="drill-group" data-dir hidden><legend class="small">Direction of Hₐ</legend><div class="drill-opts">${Object.entries({ gt: '>', lt: '<', ne: '≠' }).map(([d, s]) => `<button type="button" data-d="${d}" aria-pressed="false">Hₐ uses ${s}</button>`).join('')}</div></fieldset>
        <div class="answer-row" style="margin-top:14px"><button class="primary" data-check disabled>Check</button></div><div class="drill-fb" aria-live="polite"></div></div>`;
      render(drill);
    }
    const isTest = m => TESTS.includes(m);
    function sync() {
      drill.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === cur.pick)));
      drill.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === cur.dpick)));
      drill.querySelector('[data-dir]').hidden = !isTest(cur.pick);
      drill.querySelector('[data-check]').disabled = !cur.pick || (isTest(cur.pick) && !cur.dpick);
    }
    drill.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.m) { cur.pick = b.dataset.m; if (!isTest(cur.pick)) cur.dpick = null; sync(); }
      else if (b.dataset.d) { cur.dpick = b.dataset.d; sync(); }
      else if (b.hasAttribute('data-check')) {
        const okM = cur.pick === cur.m, okD = !cur.d || cur.dpick === cur.d, ok = okM && okD;
        score.total++; if (ok) score.right++;
        drill.querySelectorAll('.drill-opts button,[data-check]').forEach(x => { x.disabled = true; });
        const m = METHODS[cur.m];
        drill.querySelector('.drill-fb').innerHTML = `<div class="feedback ${ok ? 'correct' : ''}"><h4>${ok ? '✓ Right method.' : okM ? 'Right method, wrong direction.' : 'Not this one.'}</h4><p><strong>${m.name}${cur.d ? `, ${DIRS[cur.d]}` : ''}.</strong> ${cur.why}</p><div class="formula"><span class="math">${m.formula}</span></div><p class="small">${m.cond} <a href="${m.link}">See the notes →</a></p><button class="primary" data-next>Next scenario →</button></div>`;
        render(drill.querySelector('.drill-fb'));
      } else if (b.hasAttribute('data-next')) next();
    });
    next();
  }
  window.WhichMethod = { METHODS, SCEN, GROUPS };
})();
