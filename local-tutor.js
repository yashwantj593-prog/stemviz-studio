/* Shared by the browser and the local server. No network or account required. */
(function (root, factory) {
  const tutor = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = tutor;
  if (root) root.STEMVizLocalTutor = tutor;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  const fmt = n => Number(n.toPrecision(8)).toString();
  const result = (title, steps, answer, check) => ({
    title,
    answer: title + '\n\n' + steps.map((s, i) => (i + 1) + '. ' + s).join('\n') +
      '\n\nAnswer: ' + answer + (check ? '\nCheck: ' + check : '')
  });
  const normalize = s => String(s || '').toLowerCase()
    .replace(/−|–/g, '-').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3')
    .replace(/₄/g, '4').replace(/₅/g, '5').replace(/₆/g, '6')
    .replace(/₇/g, '7').replace(/₈/g, '8').replace(/₉/g, '9')
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi');
  const num = '([-+]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))';
  function quantity(text, units) {
    const m = text.match(new RegExp(num + '\\s*(' + units + ')(?![a-z0-9^/])', 'i'));
    return m ? Number(m[1]) : null;
  }
  const near = (text, label) => {
    const m = text.match(new RegExp('(?:' + label + ')\\s*(?:is|of|=|:)?\\s*' + num, 'i'));
    return m ? Number(m[1]) : null;
  };
  const present = (...xs) => xs.every(x => x !== null && Number.isFinite(x));
  const positive = (...xs) => present(...xs) && xs.every(x => x > 0);
  const asks = (s, pattern) => new RegExp(pattern, 'i').test(s);
  const lengthScale = { mm: .001, cm: .01, m: 1, km: 1000 };
  function lengths(s) {
    const re = /([-+]?(?:\d+(?:\.\d+)?|\.\d+))\s*(mm|cm|km|m)\b(?!\s*\/)/g;
    return [...s.matchAll(re)].map(m => ({ value: Number(m[1]), unit: m[2], metres: Number(m[1]) * lengthScale[m[2]] }));
  }
  function labeledLength(s, label) {
    const re = new RegExp('(?:' + label + ')\\s*(?:is|of|=|:)?\\s*([-+]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))\\s*(mm|cm|km|m)\\b(?!\\s*\\/)', 'i');
    const m = s.match(re);
    return m ? { value: Number(m[1]), unit: m[2], metres: Number(m[1]) * lengthScale[m[2]] } : null;
  }

  function probabilityAnswer(s) {
    if (!asks(s, 'probability|chance|probable')) return null;
    if (asks(s, 'two|three|both|at least|at most|sum|loaded|biased|unfair|without|except|neither|\\bnot\\b|never| and | or ')) return null;
    const fraction = s.match(/(\d+)\s+favou?rable\s+(?:outcomes?|cases?).*?(\d+)\s+(?:equally likely\s+)?(?:total\s+)?(?:outcomes?|cases?)/);
    if (fraction) {
      const a = Number(fraction[1]), b = Number(fraction[2]);
      if (b > 0 && a <= b) return result('Probability', ['Divide favourable outcomes by total equally likely outcomes.', 'Substitute ' + a + ' / ' + b + '.'], fmt(a / b));
    }
    if (asks(s, 'coin') && asks(s, 'head|tail') && asks(s, 'fair|toss|flip')) {
      return result('Fair coin probability', ['The equally likely outcomes are heads and tails.', 'One of the two outcomes is favourable.'], '1/2');
    }
    if (asks(s, '\\bdie\\b|\\bdice\\b|\\bdice roll\\b') && asks(s, 'fair|standard|six.sided|6.sided')) {
      let favorable = null;
      if (asks(s, 'even')) favorable = [2, 4, 6];
      else if (asks(s, 'odd')) favorable = [1, 3, 5];
      else {
        const greater = s.match(/(?:greater than|more than|above)\s*([1-6])/);
        const less = s.match(/(?:less than|below)\s*([1-6])/);
        const exact = s.match(/(?:rolling|roll|getting|a)\s*([1-6])\b/);
        if (greater) favorable = [1, 2, 3, 4, 5, 6].filter(n => n > Number(greater[1]));
        else if (less) favorable = [1, 2, 3, 4, 5, 6].filter(n => n < Number(less[1]));
        else if (exact) favorable = [Number(exact[1])];
      }
      if (favorable) {
        const g = gcd(favorable.length, 6);
        return result('Fair die probability', ['There are 6 equally likely outcomes.', 'Favourable outcomes are ' + (favorable.join(', ') || 'none') + '.'], (favorable.length / g) + '/' + (6 / g));
      }
    }
    return null;
  }

  function triangleAnswer(s) {
    if (!asks(s, 'triangle|hypotenuse|pythagor')) return null;
    if (asks(s, 'area')) {
      const base = labeledLength(s, 'base'), height = labeledLength(s, 'height|altitude');
      if (base && height && positive(base.metres, height.metres)) {
        const h = height.metres / lengthScale[base.unit];
        return result('Triangle area', ['Use A = ½ × base × perpendicular height.', 'Convert the height to ' + base.unit + ' and substitute ½ × ' + fmt(base.value) + ' × ' + fmt(h) + '.'], fmt(.5 * base.value * h) + ' ' + base.unit + '²');
      }
    }
    if (asks(s, 'right|pythagor') && asks(s, 'hypotenuse|longest side')) {
      const sides = lengths(s);
      if (sides.length === 2 && positive(...sides.map(x => x.metres)) && !asks(s, 'hypotenuse\\s*(?:is|=|of)\\s*\\d')) {
        const unit = sides[0].unit, a = sides[0].value, b = sides[1].metres / lengthScale[unit];
        return result('Pythagoras’ theorem', ['For perpendicular legs, c² = a² + b².', 'Substitute c = √(' + fmt(a) + '² + ' + fmt(b) + '²).'], fmt(Math.hypot(a, b)) + ' ' + unit);
      }
    }
    return null;
  }

  function progressionAnswer(s) {
    if (!asks(s, '\\bap\\b|arithmetic progression')) return null;
    const term = s.match(/(\d+)(?:st|nd|rd|th)\s+term/);
    const sumCount = s.match(/(?:sum|total)\s+(?:of\s+)?(?:the\s+)?(?:first\s+)?(\d+)\s+terms/);
    const n = Number((sumCount || term || [])[1] || near(s, 'n\\s*='));
    let a = near(s, 'first term|a\\s*='), d = near(s, 'common difference|d\\s*=');
    if (!present(a, d)) {
      const list = s.match(/(-?\d+(?:\.\d+)?)(?:\s*,\s*-?\d+(?:\.\d+)?){2,}/);
      if (list) {
        const terms = list[0].split(',').map(Number), diff = terms[1] - terms[0];
        if (terms.every((v, i) => i === 0 || Math.abs(v - terms[i - 1] - diff) < 1e-9)) {
          if (a === null) a = terms[0];
          if (d === null) d = diff;
        }
      }
    }
    if (!present(a, d) || !Number.isInteger(n) || n < 1 || n > 1000000) return null;
    if (asks(s, 'sum|total')) return result('Sum of an arithmetic progression',
      ['Use Sₙ = n[2a + (n − 1)d]/2.', 'Substitute a = ' + fmt(a) + ', d = ' + fmt(d) + ', n = ' + n + '.'],
      fmt(n * (2 * a + (n - 1) * d) / 2));
    if (asks(s, 'term')) return result('Arithmetic progression term',
      ['Use aₙ = a + (n − 1)d.', 'Substitute a = ' + fmt(a) + ', d = ' + fmt(d) + ', n = ' + n + '.'],
      fmt(a + (n - 1) * d));
    return null;
  }

  function coordinateAnswer(s) {
    if (!asks(s, 'distance|midpoint|mid-point|slope|gradient')) return null;
    const points = [...s.matchAll(/\(\s*([-+]?\d+(?:\.\d+)?)\s*,\s*([-+]?\d+(?:\.\d+)?)\s*\)/g)];
    if (points.length !== 2) return null;
    const [x1, y1] = points[0].slice(1).map(Number), [x2, y2] = points[1].slice(1).map(Number);
    if (asks(s, 'midpoint|mid-point')) return result('Midpoint',
      ['Use M = ((x₁ + x₂)/2, (y₁ + y₂)/2).', 'Average the x coordinates and the y coordinates separately.'],
      '(' + fmt((x1 + x2) / 2) + ', ' + fmt((y1 + y2) / 2) + ')');
    if (asks(s, 'slope|gradient')) return result('Slope between two points',
      ['Use m = (y₂ − y₁)/(x₂ − x₁).', 'Substitute the coordinates in the same order.'],
      x1 === x2 ? 'Undefined slope (vertical line).' : fmt((y2 - y1) / (x2 - x1)));
    return result('Distance between two points',
      ['Use d = √((x₂ − x₁)² + (y₂ − y₁)²).', 'Substitute d = √((' + x2 + ' − ' + x1 + ')² + (' + y2 + ' − ' + y1 + ')²).'],
      fmt(Math.hypot(x2 - x1, y2 - y1)));
  }

  function trigAnswer(s) {
    const match = s.trim().match(/^(?:(?:find|calculate|evaluate|what is)\s+)?(?:the value of\s+)?(sin|cos|tan)\s*(\d+(?:\.\d+)?)\s*(?:°|degrees?\b)\s*[?.]?$/);
    if (!match) return null;
    const angle = Number(match[2]), fn = match[1];
    if (![0, 30, 45, 60, 90].includes(angle)) return null;
    const table = {
      sin: ['0', '1/2', '√2/2', '√3/2', '1'],
      cos: ['1', '√3/2', '√2/2', '1/2', '0'],
      tan: ['0', '1/√3', '1', '√3', 'Undefined.']
    };
    const value = table[fn][[0, 30, 45, 60, 90].indexOf(angle)];
    return result('Standard trigonometric value', ['Use the standard values for ' + angle + '°.',
      fn === 'tan' ? 'Tangent is sin θ / cos θ, and division by zero is undefined.' : 'Read the value of ' + fn + ' from the standard-angle table.'], value);
  }

  function simultaneousAnswer(s) {
    if (!asks(s, 'solve|simultaneous|system of equations') || !s.includes('y') || !s.includes('x')) return null;
    const equations = [...s.matchAll(/[0-9xy()+\-*/^.\s]+=[0-9xy()+\-*/^.\s]+/g)]
      .map(m => m[0].trim().replace(/[.,;]+$/, ''));
    if (equations.length !== 2) return null;
    try {
      function coefficients(equation) {
        const [left, right] = equation.split('=');
        function at(y) {
          const l = polynomial(left.replace(/y/g, '(' + y + ')'));
          const r = polynomial(right.replace(/y/g, '(' + y + ')'));
          return Array.from({ length: 3 }, (_, i) => (l[i] || 0) - (r[i] || 0));
        }
        const z = at(0), one = at(1), two = at(2), minus = at(-1), eps = 1e-9;
        if ([z[2], one[2], two[2], minus[2], one[1] - z[1], two[1] - z[1], minus[1] - z[1],
          two[0] - 2 * one[0] + z[0], minus[0] - 2 * z[0] + one[0]].some(v => Math.abs(v) > eps)) throw Error('nonlinear');
        return [z[1], one[0] - z[0], z[0]];
      }
      const [a, b, c] = coefficients(equations[0]), [d, e, f] = coefficients(equations[1]);
      const determinant = a * e - b * d;
      if (Math.abs(determinant) < 1e-12) return result('Simultaneous equations',
        ['Eliminate one variable by comparing the equations.', 'The coefficient determinant is zero.'],
        'No unique solution. The lines are parallel or coincide.');
      const x = (b * f - e * c) / determinant, y = (d * c - a * f) / determinant;
      return result('Simultaneous linear equations', [
        'Write the equations as ' + fmt(a) + 'x + (' + fmt(b) + ')y = ' + fmt(-c) + ' and ' + fmt(d) + 'x + (' + fmt(e) + ')y = ' + fmt(-f) + '.',
        'Multiply the first equation by ' + fmt(e) + ' and the second by ' + fmt(b) + '. Subtract to eliminate y.',
        'This gives ' + fmt(determinant) + 'x = ' + fmt(b * f - e * c) + ', so x = ' + fmt(x) + '.',
        'Eliminate x in the same way to obtain y = ' + fmt(y) + '. Check both original equations.'],
        'x = ' + fmt(x) + ', y = ' + fmt(y));
    } catch (_) { return null; }
  }

  // Parse a polynomial through arithmetic operations, keeping coefficients up to x².
  function polynomial(source) {
    const s = source.replace(/\s/g, '').replace(/\*\*/g, '^');
    const tokens = s.match(/(?:\d+(?:\.\d+)?|\.\d+)|x|[()+\-*/^]/g) || [];
    if (tokens.join('') !== s || !tokens.length) throw Error('expression');
    let i = 0;
    const add = (a, b, sign) => Array.from({ length: Math.max(a.length, b.length) },
      (_, j) => (a[j] || 0) + sign * (b[j] || 0));
    function mul(a, b) {
      const c = Array(a.length + b.length - 1).fill(0);
      a.forEach((v, j) => b.forEach((w, k) => { c[j + k] += v * w; }));
      while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-12) c.pop();
      if (c.length > 3) throw Error('degree');
      return c;
    }
    function atom() {
      if (tokens[i] === '+') { i++; return atom(); }
      if (tokens[i] === '-') { i++; return mul([-1], atom()); }
      let a;
      if (tokens[i] === '(') {
        i++; a = sum(); if (tokens[i++] !== ')') throw Error('parenthesis');
      } else if (tokens[i] === 'x') { i++; a = [0, 1]; }
      else if (tokens[i] && /^(?:\d|\.)/.test(tokens[i])) { a = [Number(tokens[i++])]; }
      else throw Error('number');
      if (tokens[i] === '^') {
        i++; const e = Number(tokens[i++]);
        if (!Number.isInteger(e) || e < 0 || e > 2) throw Error('power');
        a = e === 0 ? [1] : e === 1 ? a : mul(a, a);
      }
      return a;
    }
    function product() {
      let a = atom();
      while (i < tokens.length) {
        if (tokens[i] === '*') { i++; a = mul(a, atom()); }
        else if (tokens[i] === '/') {
          i++; const b = atom();
          if (b.length !== 1 || b[0] === 0) throw Error('division');
          a = a.map(v => v / b[0]);
        } else if (tokens[i] === '(' || tokens[i] === 'x' || /^(?:\d|\.)/.test(tokens[i])) {
          a = mul(a, atom());
        } else break;
      }
      return a;
    }
    function sum() {
      let a = product();
      while (tokens[i] === '+' || tokens[i] === '-') {
        const sign = tokens[i++] === '+' ? 1 : -1;
        a = add(a, product(), sign);
      }
      return a;
    }
    const value = sum();
    if (i !== tokens.length || value.some(v => !Number.isFinite(v))) throw Error('expression');
    return value;
  }
  function mathAnswer(raw, s) {
    if (asks(s, 'triangle') && asks(s, 'angle') && asks(s, '180|sum of|angles sum') &&
        asks(s, 'prove|proof|explain|why')) {
      return result('Angle sum of a triangle', [
        'Draw triangle ABC. Through A, draw a line parallel to BC.',
        'The angles made by AB and AC with the parallel line equal the interior angles at B and C by alternate interior angles.',
        'Those two angles and angle BAC lie along a straight line, so their sum is 180°.'
      ], 'The three interior angles add to 180°.');
    }
    const simultaneous = simultaneousAnswer(s);
    if (simultaneous) return simultaneous;
    const coordinates = coordinateAnswer(s);
    if (coordinates) return coordinates;
    const trig = trigAnswer(s);
    if (trig) return trig;
    const probability = probabilityAnswer(s);
    if (probability) return probability;
    const triangle = triangleAnswer(s);
    if (triangle) return triangle;
    const progression = progressionAnswer(s);
    if (progression) return progression;
    const eq = s.match(/[\d x()+\-*/^.]+=[\d x()+\-*/^.]+/);
    if (eq && eq[0].includes('x') && asks(s, 'solve|roots?|factor|equation|find x|^\\s*[\\d(x-]')) {
      try {
        const [l, r] = eq[0].split('=');
        const a = polynomial(l), b = polynomial(r);
        const c = (a[0] || 0) - (b[0] || 0);
        const d = (a[1] || 0) - (b[1] || 0);
        const e = (a[2] || 0) - (b[2] || 0);
        if (Math.abs(e) < 1e-12) {
          if (Math.abs(d) < 1e-12) return result('Linear equation', ['Collect like terms on one side.', 'The variable terms cancel.'], Math.abs(c) < 1e-12 ? 'All real x values satisfy the equation.' : 'No solution.');
          return result('Linear equation', ['Collect terms to get ' + fmt(d) + 'x + (' + fmt(c) + ') = 0.', 'Subtract ' + fmt(c) + ' and divide by ' + fmt(d) + '.', 'x = ' + fmt(-c / d) + '.'], 'x = ' + fmt(-c / d), 'Substitute the value into the original equation.');
        }
        const disc = d * d - 4 * e * c;
        const steps = ['Write the equation as ' + fmt(e) + 'x² + (' + fmt(d) + ')x + (' + fmt(c) + ') = 0.',
          'Use x = (−b ± √(b² − 4ac)) / (2a).',
          'The discriminant is ' + fmt(disc) + '.'];
        if (disc < 0) return result('Quadratic equation', steps, 'No real roots.');
        const roots = [(-d + Math.sqrt(disc)) / (2 * e), (-d - Math.sqrt(disc)) / (2 * e)];
        steps.push('Substitute a = ' + fmt(e) + ', b = ' + fmt(d) + ', c = ' + fmt(c) + '.');
        return result('Quadratic equation', steps, 'x = ' + fmt(roots[0]) + ' or x = ' + fmt(roots[1]), 'The roots can be checked by substitution.');
      } catch (_) { /* Give a more useful fallback below. */ }
    }
    const percent = s.match(/([-+]?\d+(?:\.\d+)?)\s*%\s*(?:of)\s*([-+]?\d+(?:\.\d+)?)/);
    if (percent) {
      const p = Number(percent[1]), n = Number(percent[2]);
      return result('Percentage of a quantity', ['Convert ' + fmt(p) + '% to ' + fmt(p) + '/100.', 'Multiply by ' + fmt(n) + '.'], fmt(p * n / 100));
    }
    const radius = near(s, 'radius|r\\s*=');
    if (positive(radius) && asks(s, 'circle|circular') && asks(s, 'area|circumference|perimeter')) {
      const unit = (s.match(/\d\s*(mm|cm|km|m)\b/) || [])[1] || 'units';
      const area = asks(s, 'area');
      return result('Circle ' + (area ? 'area' : 'circumference'),
        [area ? 'Use A = πr².' : 'Use C = 2πr.', 'Substitute r = ' + fmt(radius) + ' ' + unit + '.'],
        fmt(area ? Math.PI * radius * radius : 2 * Math.PI * radius) + ' ' + unit + (area ? '²' : ''));
    }
    if (asks(s, 'simple interest') && present(near(s, 'principal|p\\s*='), near(s, 'rate|r\\s*='), near(s, 'time|years|t\\s*='))) {
      const p = near(s, 'principal|p\\s*='), r = near(s, 'rate|r\\s*='), t = near(s, 'time|years|t\\s*=');
      if (p >= 0 && r >= 0 && t >= 0) return result('Simple interest',
        ['Use I = Prt/100 for annual rate r percent and time t in years.', 'Substitute ' + fmt(p) + ' × ' + fmt(r) + ' × ' + fmt(t) + ' / 100.'],
        'Interest = ' + fmt(p * r * t / 100) + '; amount = ' + fmt(p + p * r * t / 100));
    }
    if (asks(s, 'mean|median|mode') && asks(s, '\\d\\s*,\\s*\\d')) {
      const list = s.match(/[-+]?\d+(?:\.\d+)?(?:\s*,\s*[-+]?\d+(?:\.\d+)?)+/);
      if (list) {
        const values = list[0].split(',').map(Number).sort((a, b) => a - b);
        const count = values.length, mid = Math.floor(count / 2);
        if (asks(s, 'median')) {
          const median = count % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
          return result('Median', ['Sort the values ' + values.join(', ') + '.', 'Find the middle value, or average the two middle values.'], fmt(median));
        }
        if (asks(s, 'mode')) {
          const frequencies = new Map();
          values.forEach(v => frequencies.set(v, (frequencies.get(v) || 0) + 1));
          const max = Math.max(...frequencies.values());
          const modes = [...frequencies].filter(([, n]) => n === max).map(([v]) => v);
          return result('Mode', ['Count how often each value occurs.', 'The largest frequency is ' + max + '.'], max === 1 ? 'No unique mode.' : modes.join(', '));
        }
        const total = values.reduce((a, b) => a + b, 0);
        return result('Mean', ['Add the values to get ' + fmt(total) + '.', 'Divide by the number of values, ' + count + '.'], fmt(total / count));
      }
    }
    const slope = s.match(/y\s*=\s*([+-]?(?:\d+(?:\.\d+)?)?)\s*x\s*([+-]\s*\d+(?:\.\d+)?)?/);
    if (slope && asks(s, 'slope|gradient|intercept|graph')) {
      const m = slope[1] === '-' ? -1 : slope[1] === '+' || slope[1] === '' ? 1 : Number(slope[1]);
      const b = slope[2] ? Number(slope[2].replace(/\s/g, '')) : 0;
      return result('Straight line', ['Compare with y = mx + b.', 'The coefficient of x is the slope m = ' + fmt(m) + '.', 'The constant is the y-intercept b = ' + fmt(b) + '.'],
        'Slope ' + fmt(m) + ', y-intercept ' + fmt(b) + (m ? ', x-intercept ' + fmt(-b / m) : ''), 'At x = 0, y = ' + fmt(b) + '.');
    }
    if (/^\s*(?:calculate|evaluate|simplify|what is)?\s*[\d.()+\-*/^ ]+\s*\??\s*$/.test(s)) {
      const expr = s.replace(/^\s*(calculate|evaluate|simplify|what is)\s*/, '').replace(/\?\s*$/, '').trim();
      try {
        const v = polynomial(expr);
        if (v.length === 1) return result('Arithmetic', ['Evaluate brackets and powers first.', 'Perform multiplication and division before addition and subtraction.'], fmt(v[0]));
      } catch (_) {}
    }
    return null;
  }

  function physicsAnswer(s) {
    if (asks(s, 'pressure') && asks(s, 'find|calculate|determine|what is')) {
      const force = quantity(s, 'n|newtons?');
      const area = s.match(/(\d+(?:\.\d+)?)\s*(cm|mm|m)\^?2\b/);
      if (present(force) && area && Number(area[1]) > 0) {
        const squareMetres = Number(area[1]) * lengthScale[area[2]] ** 2;
        return result('Pressure', ['Use p = F/A for a perpendicular force.', 'Convert the area to ' + fmt(squareMetres) + ' m² and divide ' + fmt(force) + ' N by it.'], fmt(force / squareMetres) + ' Pa');
      }
    }
    if (asks(s, 'gravitational potential energy|potential energy due to gravity') &&
        asks(s, 'find|calculate|determine|what is')) {
      const mass = quantity(s, 'kg|kilograms?'), height = labeledLength(s, 'height|above the ground|h\\s*=');
      const g = quantity(s, 'm/s\\^?2');
      if (positive(mass) && height && present(height.metres) && (positive(g) || asks(s, 'earth'))) {
        const gravity = g === null ? 9.8 : g;
        return result('Gravitational potential energy', ['Use E = mgh relative to the chosen zero height.',
          (g === null ? 'Assume g = 9.8 m/s² near Earth. ' : '') + 'Substitute m = ' + fmt(mass) + ' kg, g = ' + fmt(gravity) + ' m/s², h = ' + fmt(height.metres) + ' m.'],
          fmt(mass * gravity * height.metres) + ' J');
      }
    }
    if (asks(s, 'resistor|resistance') && asks(s, 'equivalent|total|combined') &&
        asks(s, 'parallel|series') && !(asks(s, 'parallel') && asks(s, 'series'))) {
      const values = [...s.matchAll(/(\d+(?:\.\d+)?)\s*(?:ohms?\b|ω)/g)].map(m => Number(m[1]));
      const clean = values.filter(Number.isFinite);
      if (clean.length >= 2 && clean.length <= 10 && clean.every(v => v > 0)) {
        const parallel = asks(s, 'parallel');
        const total = parallel ? 1 / clean.reduce((a, b) => a + 1 / b, 0) : clean.reduce((a, b) => a + b, 0);
        return result('Equivalent resistance', [
          parallel ? 'For ideal parallel resistors, 1/R = 1/R₁ + 1/R₂ + …' : 'For series resistors, R = R₁ + R₂ + …',
          parallel ? 'Add the reciprocals, then take the reciprocal of the sum.' : 'Add the resistances ' + clean.join(' + ') + '.'
        ], fmt(total) + ' Ω');
      }
    }
    if (asks(s, 'wave|wavelength|frequency|sound')) {
      const hz = quantity(s, 'hz|hertz'), waveLengths = lengths(s);
      const waveSpeed = quantity(s, 'm/s');
      const lambda = labeledLength(s, 'wavelength') || (waveLengths.length === 1 ? waveLengths[0] : null);
      if (lambda && positive(lambda.metres, hz) &&
          asks(s, '(?:find|calculate|determine|what is)\\s+(?:the |its )?(?:wave )?(?:speed|velocity)')) {
        return result('Wave speed', ['Use v = fλ.', 'Convert wavelength to metres and substitute ' + fmt(hz) + ' Hz × ' + fmt(lambda.metres) + ' m.'], fmt(hz * lambda.metres) + ' m/s');
      }
      if (positive(waveSpeed, lambda && lambda.metres) &&
          asks(s, '(?:find|calculate|determine|what is)\\s+(?:the |its )?(?:wave )?frequency')) {
        return result('Wave frequency', ['Use f = v/λ.', 'Convert wavelength to metres before dividing.'], fmt(waveSpeed / lambda.metres) + ' Hz');
      }
      if (positive(waveSpeed, hz) && asks(s, '(?:find|calculate|determine|what is)\\s+(?:the |its )?wavelength')) {
        return result('Wavelength', ['Use λ = v/f.', 'Divide the wave speed by the frequency.'], fmt(waveSpeed / hz) + ' m');
      }
    }
    if (!asks(s, 'wave|wavelength|frequency|sound') &&
        asks(s, '(?:find|calculate|determine|what is)\\s+(?:the |its |average )?(?:speed|velocity)')) {
      const distances = lengths(s), time = quantity(s, 's|seconds?');
      if (distances.length === 1 && positive(distances[0].metres, time)) {
        return result('Average speed', ['Use speed = distance / time.', 'Convert distance to metres and divide by ' + fmt(time) + ' s.'], fmt(distances[0].metres / time) + ' m/s',
          'For velocity, use displacement and include direction.');
      }
    }
    const force = quantity(s, 'n|newtons?'), mass = quantity(s, 'kg|kilograms?');
    const accel = quantity(s, 'm/s\\^?2|m s\\^-?2');
    if (asks(s, 'acceleration|accelerat|net force|resultant force|newton.s second|f\\s*=\\s*ma') && positive(force, mass) && asks(s, 'find|calculate|what|determine|acceleration')) {
      return result('Newton’s second law', ['Use F = ma, where F is the net force.', 'Rearrange to a = F/m.', 'Substitute a = ' + fmt(force) + ' N / ' + fmt(mass) + ' kg.'], fmt(force / mass) + ' m/s²', 'm × a = ' + fmt(force) + ' N.');
    }
    if (asks(s, 'force|newton.s second') && positive(mass) && present(accel) && asks(s, 'find|calculate|what|determine')) {
      return result('Newton’s second law', ['Use F = ma.', 'Substitute F = ' + fmt(mass) + ' kg × ' + fmt(accel) + ' m/s².'], fmt(mass * accel) + ' N');
    }
    const volts = quantity(s, 'v|volts?'), amps = quantity(s, 'a|amperes?|amps?'), ohms = quantity(s, 'ω|ohms?');
    if (asks(s, 'ohm|voltage|current|resistance|resistor|circuit') && [volts, amps, ohms].filter(x => x !== null).length >= 2) {
      if (volts !== null && positive(ohms) && asks(s, 'current|find i\\b')) return result('Ohm’s law', ['Use V = IR.', 'Rearrange to I = V/R.', 'Substitute I = ' + fmt(volts) + ' V / ' + fmt(ohms) + ' Ω.'], fmt(volts / ohms) + ' A');
      if (amps !== null && ohms !== null && asks(s, 'voltage|potential difference')) return result('Ohm’s law', ['Use V = IR.', 'Substitute I = ' + fmt(amps) + ' A and R = ' + fmt(ohms) + ' Ω.'], fmt(amps * ohms) + ' V');
      if (volts !== null && positive(amps) && asks(s, 'resistance')) return result('Ohm’s law', ['Use V = IR.', 'Rearrange to R = V/I.', 'Substitute ' + fmt(volts) + ' V / ' + fmt(amps) + ' A.'], fmt(volts / amps) + ' Ω');
    }
    const frequency = quantity(s, 'hz|hertz'), wavelength = quantity(s, 'm|metres?|meters?');
    if (asks(s, 'wave|frequency|wavelength|sound') && positive(frequency, wavelength) && asks(s, '(?:find|calculate|determine|what is)\\s+(?:the |its )?(?:wave )?(?:speed|velocity)')) {
      return result('Wave speed', ['Use v = fλ.', 'Substitute f = ' + fmt(frequency) + ' Hz and λ = ' + fmt(wavelength) + ' m.'], fmt(frequency * wavelength) + ' m/s');
    }
    const distance = quantity(s, 'm|metres?|meters?'), seconds = quantity(s, 's|seconds?');
    const initial = near(s, 'initial (?:velocity|speed)|u\\s*=');
    const final = near(s, 'final (?:velocity|speed)|v\\s*=');
    if (asks(s, 'acceleration|accelerat') && present(initial, final) && positive(seconds) && asks(s, 'm/s')) {
      return result('Average acceleration', ['Use a = (v − u)/t for velocities in the same direction.',
        'Substitute (' + fmt(final) + ' − ' + fmt(initial) + ') m/s divided by ' + fmt(seconds) + ' s.'],
        fmt((final - initial) / seconds) + ' m/s²');
    }
    const kgPerM3 = quantity(s, 'kg/m\\^?3|kg m\\^-?3');
    const volume = quantity(s, 'm\\^?3|cubic metres?|cubic meters?');
    if (asks(s, 'density') && positive(mass, volume)) {
      return result('Density', ['Use ρ = m/V.', 'Substitute ' + fmt(mass) + ' kg / ' + fmt(volume) + ' m³.'], fmt(mass / volume) + ' kg/m³');
    }
    if (asks(s, 'mass') && positive(kgPerM3, volume)) {
      return result('Mass from density', ['Use m = ρV.', 'Substitute ' + fmt(kgPerM3) + ' kg/m³ × ' + fmt(volume) + ' m³.'], fmt(kgPerM3 * volume) + ' kg');
    }
    const heatCapacity = quantity(s, 'j/kg\\s*\\^?\\s*(?:k|°c)|j/(?:kg\\s*(?:k|°c))');
    const temperatureChange = near(s, 'temperature change|change in temperature|delta t|Δt');
    if (asks(s, 'heat|thermal energy|q\\s*=') && positive(mass, heatCapacity) && present(temperatureChange)) {
      return result('Heat capacity calculation', ['Use Q = mcΔT when there is no change of state.',
        'Substitute ' + fmt(mass) + ' kg × ' + fmt(heatCapacity) + ' J/(kg·K) × ' + fmt(temperatureChange) + ' K.'],
        fmt(mass * heatCapacity * temperatureChange) + ' J');
    }
    if (asks(s, 'speed|velocity') && asks(s, 'distance|displacement') && present(distance) && positive(seconds)) {
      return result('Average speed', ['For distance travelled, average speed = distance / time.', 'Substitute ' + fmt(distance) + ' m / ' + fmt(seconds) + ' s.'], fmt(distance / seconds) + ' m/s', 'For average velocity, use displacement instead of distance.');
    }
    const joules = quantity(s, 'j|joules?'), watts = quantity(s, 'w|watts?');
    if (asks(s, 'power') && present(joules) && positive(seconds)) return result('Average power', ['Use P = W/t, where W is work or energy.', 'Substitute ' + fmt(joules) + ' J / ' + fmt(seconds) + ' s.'], fmt(joules / seconds) + ' W');
    if (asks(s, 'work') && present(force, distance) && asks(s, 'parallel|along|in the direction|force and distance')) return result('Work done', ['For force parallel to displacement, W = Fs.', 'Substitute ' + fmt(force) + ' N × ' + fmt(distance) + ' m.'], fmt(force * distance) + ' J');
    const kg = mass, speed = quantity(s, 'm/s(?!\\^?2)');
    if (asks(s, 'kinetic energy') && positive(kg) && present(speed)) return result('Kinetic energy', ['Use Eₖ = ½mv².', 'Substitute ½ × ' + fmt(kg) + ' × ' + fmt(speed) + '².'], fmt(.5 * kg * speed * speed) + ' J');
    if (asks(s, 'electric power') && present(volts, amps)) return result('Electrical power', ['Use P = VI.', 'Substitute ' + fmt(volts) + ' V × ' + fmt(amps) + ' A.'], fmt(volts * amps) + ' W');
    return null;
  }

  const atomicMass = { H:1, He:4, Li:7, Be:9, B:11, C:12, N:14, O:16, F:19, Ne:20, Na:23, Mg:24, Al:27, Si:28, P:31, S:32, Cl:35.5, Ar:40, K:39, Ca:40, Fe:56, Cu:63.5, Zn:65, Br:80, Ag:108, I:127, Ba:137, Pb:207 };
  function atoms(formula) {
    const tokens = formula.match(/[A-Z][a-z]?|\d+|[()]/g) || [];
    if (tokens.join('') !== formula || !tokens.length) throw Error('formula');
    let i = 0;
    function group(nested) {
      const counts = {};
      while (i < tokens.length && tokens[i] !== ')') {
        let part;
        if (tokens[i] === '(') {
          i++; part = group(true);
          if (tokens[i++] !== ')') throw Error('parenthesis');
        } else {
          const element = tokens[i++];
          if (!Object.prototype.hasOwnProperty.call(atomicMass, element)) throw Error('element');
          part = { [element]: 1 };
        }
        const count = /^\d+$/.test(tokens[i] || '') ? Number(tokens[i++]) : 1;
        if (count < 1 || count > 100) throw Error('count');
        Object.entries(part).forEach(([el, v]) => { counts[el] = (counts[el] || 0) + v * count; });
      }
      if (!Object.keys(counts).length || (!nested && i !== tokens.length)) throw Error('formula');
      return counts;
    }
    return group(false);
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function balanceEquation(raw) {
    const normalized = raw.replace(/[₀-₉]/g, c => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)))
      .replace(/→|⟶|=>|=/g, '->').replace(/\s/g, '');
    const sides = normalized.split('->');
    if (sides.length !== 2) return null;
    const left = sides[0].split('+').map(x => x.replace(/^\d+/, ''));
    const right = sides[1].split('+').map(x => x.replace(/^\d+/, ''));
    const formulas = left.concat(right);
    if (formulas.length < 2 || formulas.length > 8) return null;
    try {
      const maps = formulas.map(atoms);
      const elements = [...new Set(maps.flatMap(m => Object.keys(m)))];
      const matrix = elements.map(el => maps.map((m, j) => (m[el] || 0) * (j < left.length ? 1 : -1)));
      const pivots = []; let row = 0;
      for (let col = 0; col < formulas.length && row < matrix.length; col++) {
        let p = matrix.findIndex((r, j) => j >= row && Math.abs(r[col]) > 1e-9);
        if (p < 0) continue;
        [matrix[row], matrix[p]] = [matrix[p], matrix[row]];
        const pivot = matrix[row][col]; matrix[row] = matrix[row].map(v => v / pivot);
        for (let j = 0; j < matrix.length; j++) if (j !== row) {
          const f = matrix[j][col]; matrix[j] = matrix[j].map((v, k) => v - f * matrix[row][k]);
        }
        pivots.push(col); row++;
      }
      const free = formulas.map((_, i) => i).filter(i => !pivots.includes(i));
      if (free.length !== 1) return null;
      const v = Array(formulas.length).fill(0); v[free[0]] = 1;
      pivots.forEach((col, j) => { v[col] = -matrix[j][free[0]]; });
      let scale = 1;
      while (scale <= 1000 && !v.every(x => Math.abs(x * scale - Math.round(x * scale)) < 1e-7)) scale++;
      if (scale > 1000) return null;
      let coeff = v.map(x => Math.round(x * scale));
      if (coeff.every(x => x < 0)) coeff = coeff.map(x => -x);
      if (!coeff.every(x => x > 0 && x <= 1000)) return null;
      const divisor = coeff.reduce(gcd); coeff = coeff.map(x => x / divisor);
      if (!elements.every(el => maps.reduce((sum, m, j) => sum + (m[el] || 0) * coeff[j] * (j < left.length ? 1 : -1), 0) === 0)) return null;
      const terms = formulas.map((f, j) => (coeff[j] === 1 ? '' : coeff[j]) + f);
      return result('Balancing a chemical equation', ['Count each element on both sides.', 'Change coefficients in front of formulas while keeping subscripts fixed.', 'Use the smallest whole-number coefficients that conserve every element.'],
        terms.slice(0, left.length).join(' + ') + ' → ' + terms.slice(left.length).join(' + '),
        elements.map(el => el + ': ' + maps.slice(0, left.length).reduce((n, m, j) => n + (m[el] || 0) * coeff[j], 0) + ' on each side').join('; '));
    } catch (_) { return null; }
  }
  function chemistryAnswer(raw, s) {
    const eq = raw.match(/\b[A-Z][A-Za-z0-9₀-₉()]*(?:\s*\+\s*[A-Z][A-Za-z0-9₀-₉()]*)*\s*(?:→|⟶|->|=>|=)\s*[A-Z][A-Za-z0-9₀-₉()]*(?:\s*\+\s*[A-Z][A-Za-z0-9₀-₉()]*)*/);
    if (asks(s, 'how many moles|find (?:the )?moles of|calculate (?:the )?moles of') &&
        asks(s, 'react|form|yield|produc')) {
      const input = s.match(/(\d+(?:\.\d+)?)\s*(?:mol|moles)\s+(?:of\s+)?([a-z][a-z0-9]*)/);
      const target = s.match(/(?:how many moles|find (?:the )?moles|calculate (?:the )?moles)\s+of\s+([a-z][a-z0-9]*)/);
      const aliases = { hydrogen: 'H2', oxygen: 'O2', water: 'H2O', nitrogen: 'N2', ammonia: 'NH3', methane: 'CH4', carbondioxide: 'CO2' };
      let reaction = eq && eq[0].trim();
      if (!reaction && input && target && target[1] === 'water' &&
          ['hydrogen', 'oxygen'].includes(input[2]) && asks(s, 'hydrogen') && asks(s, 'oxygen')) reaction = 'H2 + O2 -> H2O';
      if (input && target && reaction) {
        const balanced = balanceEquation(reaction);
        if (balanced) {
          const equation = (balanced.answer.match(/(?:^|\n)Answer: ([^\n]+)/) || [])[1];
          const sides = equation && equation.split(' → ');
          const parseSide = side => side.split(' + ').map(term => {
            const m = term.match(/^(\d*)([A-Za-z][A-Za-z0-9()]*)$/);
            return m ? { count: Number(m[1] || 1), formula: m[2] } : null;
          });
          if (sides && sides.length === 2) {
            const left = parseSide(sides[0]), right = parseSide(sides[1]);
            const matches = (term, name) => term && (term.formula.toLowerCase() === name ||
              (aliases[name] && term.formula === aliases[name]));
            const from = left.find(t => matches(t, input[2])), to = right.find(t => matches(t, target[1]));
            if (from && to && Number(input[1]) >= 0) {
              const n = Number(input[1]);
              return result('Mole ratio', ['Balance the equation: ' + equation + '.',
                'The ratio of ' + from.formula + ' to ' + to.formula + ' is ' + from.count + ':' + to.count + '.',
                'Assuming other reactants are in excess, multiply ' + fmt(n) + ' mol by ' + to.count + '/' + from.count + '.'],
                fmt(n * to.count / from.count) + ' mol');
            }
          }
        }
      }
    }
    if (eq && asks(s, 'balanc|equation|reaction')) {
      const answer = balanceEquation(eq[0].trim());
      if (answer) return answer;
    }
    const formula = raw.match(/\b[A-Z][A-Za-z0-9()]*(?:[₀-₉][A-Za-z0-9₀-₉()]*)*/g) || [];
    const candidate = formula.find(f => {
      if (!/[a-z0-9₀-₉()]/.test(f) || /^(How|What|Find|Calculate|Class|Molar|Mass)$/.test(f)) return false;
      try { atoms(f.replace(/[₀-₉]/g, c => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)))); return true; }
      catch (_) { return false; }
    });
    if (candidate && asks(s, 'molar mass|molecular mass|relative molecular|moles?|mass|percent|composition')) {
      try {
        const f = candidate.replace(/[₀-₉]/g, c => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
        const counts = atoms(f);
        const molar = Object.entries(counts).reduce((n, [el, count]) => n + atomicMass[el] * count, 0);
        const terms = Object.entries(counts).map(([el, count]) => count + ' × ' + atomicMass[el] + ' (' + el + ')').join(' + ');
        if (asks(s, 'percent|composition')) {
          const names = { hydrogen: 'H', carbon: 'C', nitrogen: 'N', oxygen: 'O', sodium: 'Na', magnesium: 'Mg',
            aluminium: 'Al', aluminum: 'Al', sulfur: 'S', sulphur: 'S', chlorine: 'Cl', calcium: 'Ca', iron: 'Fe', copper: 'Cu' };
          const requested = Object.keys(names).find(name => asks(s, '\\b' + name + '\\b'));
          const elements = requested ? [names[requested]] : Object.keys(counts);
          if (!elements.every(el => counts[el])) return null;
          const values = elements.map(el => el + ' = ' + fmt(100 * counts[el] * atomicMass[el] / molar) + '%');
          return result('Percentage composition of ' + f, ['Molar mass = ' + terms + ' = ' + fmt(molar) + ' g/mol.',
            'Percentage by mass = (mass contribution of the element / molar mass) × 100.'], values.join(', '));
        }
        const grams = quantity(s, 'g|grams?'), moles = quantity(s, 'mol|moles?');
        if (grams !== null && asks(s, 'moles?|amount')) return result('Moles from mass', ['Molar mass of ' + f + ' = ' + terms + ' = ' + fmt(molar) + ' g/mol.', 'Use n = m/M.', 'Substitute ' + fmt(grams) + ' g / ' + fmt(molar) + ' g/mol.'], fmt(grams / molar) + ' mol');
        if (moles !== null && asks(s, 'mass')) return result('Mass from moles', ['Molar mass of ' + f + ' = ' + terms + ' = ' + fmt(molar) + ' g/mol.', 'Use m = nM.', 'Multiply ' + fmt(moles) + ' mol × ' + fmt(molar) + ' g/mol.'], fmt(moles * molar) + ' g');
        return result('Molar mass of ' + f, ['Use the approximate school atomic masses.', 'Add the contributions ' + terms + '.'], fmt(molar) + ' g/mol');
      } catch (_) {}
    }
    return null;
  }

  const focusedLessons = [
    ['math', 'discriminant.*(?:negative|less than zero)|(?:negative|less than zero).*discriminant',
      'Negative discriminant', 'For ax² + bx + c = 0, the discriminant is b² − 4ac. If it is negative, the quadratic formula requires the square root of a negative number. There are no real roots. Over complex numbers, the roots form a conjugate pair.',
      'State whether the question asks for real or complex roots.'],
    ['math', 'discriminant.*(?:zero|equal roots)|(?:equal roots|repeated roots).*discriminant',
      'Equal roots', 'When b² − 4ac = 0, the square-root term in the quadratic formula is zero. Both roots equal −b/(2a), provided a ≠ 0.',
      'Show the discriminant calculation and the repeated root.'],
    ['math', 'similar triangles|triangle similarity',
      'Similar triangles', 'Similar triangles have equal corresponding angles and proportional corresponding sides. AA similarity is enough when two angles in one triangle equal two angles in the other. Match corresponding vertices before writing side ratios.',
      'Write the correspondence in the same order on both sides of each ratio.'],
    ['math', 'perpendicular.*(?:slope|gradient)|(?:slope|gradient).*perpendicular',
      'Perpendicular lines', 'For two nonvertical, nonhorizontal lines with finite slopes, perpendicular slopes satisfy m₁m₂ = −1. A horizontal line is perpendicular to a vertical line, whose slope is undefined.',
      'Check whether either line is vertical before using the product rule.'],
    ['physics', 'why.*(?:fuse|circuit breaker)',
      'Fuse and circuit breaker', 'A fuse melts when excessive current heats its element, opening the circuit. A circuit breaker opens the circuit through a tripping mechanism and can usually be reset after the fault is addressed.',
      'Explain how excess current can cause heating and how opening the circuit limits damage.'],
    ['physics', 'why.*transformer.*(?:ac|alternating|dc|direct)|transformer.*(?:work on|use|require).*(?:ac|alternating|dc)',
      'Transformers and alternating current', 'A transformer relies on changing magnetic flux to induce a voltage in its secondary coil. Alternating current produces changing flux. Steady direct current does not maintain an induced secondary voltage after the switching transient.',
      'Mention electromagnetic induction and changing flux.'],
    ['physics', 'why.*(?:sky.*blue|blue.*sky)',
      'Blue sky', 'Air molecules scatter shorter visible wavelengths more strongly than longer wavelengths. Scattered sunlight reaching our eyes from the sky is therefore enriched in blue light. The observed colour also depends on the sunlight spectrum and our vision.',
      'Name Rayleigh scattering and compare short and long wavelengths.'],
    ['physics', 'real.*virtual image|virtual.*real image',
      'Real and virtual images', 'A real image forms where light rays actually converge and can be projected onto a screen. A virtual image forms where the backward extensions of rays appear to meet and cannot be projected directly onto a screen.',
      'Draw actual rays as solid lines and backward extensions as dotted lines.'],
    ['chemistry', 'why.*(?:graphite|diamond)|(?:graphite|diamond).*(?:conduct|electric)',
      'Graphite and diamond', 'In graphite, each carbon bonds to three neighbours and some electrons can move along the layers, allowing conduction. In diamond, each carbon bonds to four neighbours in a rigid network, with no comparable mobile electrons under ordinary conditions.',
      'Compare bonding and electron mobility in the two structures.'],
    ['chemistry', '(?:ionic|molten|solid).*(?:conduct|electric)|(?:conduct|electric).*(?:ionic|molten)',
      'Electrical conduction in ionic compounds', 'Solid ionic compounds generally do not conduct electricity because their ions are fixed in a lattice. When molten or dissolved in water, mobile ions can carry charge. Conductivity depends on the presence of mobile charged particles.',
      'Compare the movement of ions in solid and molten states.'],
    ['chemistry', 'why.*(?:noble gases|group 18)|(?:noble gases|group 18).*(?:react|stable|inert)',
      'Noble gas stability', 'Noble gases have filled outer electron shells, so they generally have little tendency to gain, lose or share electrons. Some heavier noble gases can form compounds under suitable conditions.',
      'Mention the filled valence shell and avoid calling every noble gas completely unreactive.'],
    ['chemistry', 'why.*(?:water.*polar|polar.*water)|(?:water).*(?:polar molecule|polar nature)',
      'Polarity of water', 'Oxygen attracts the shared electrons more strongly than hydrogen. Water has a bent shape, so the two bond dipoles do not cancel. The molecule has a net dipole, with a partially negative oxygen end.',
      'Use both electronegativity and molecular shape in the explanation.']
  ];

  const concepts = [
    ['physics', 'newton|inertia|laws of motion', 'Newton’s laws', 'An object keeps its velocity unless a net force acts on it. Net force changes momentum, and for constant mass F = ma. Forces between two interacting bodies are equal and opposite and act on different bodies.', 'Name the law and identify the forces acting on the chosen body.'],
    ['physics', 'concave lens|diverging lens', 'Concave lens', 'For a real object, a concave lens makes rays diverge. Their backward extensions meet on the object side, giving a virtual, upright, diminished image.', 'Draw two rays and use dotted backward extensions to locate the image.'],
    ['physics', 'total internal reflection', 'Total internal reflection', 'Light travelling from an optically denser to a rarer medium is totally reflected when its angle of incidence exceeds the critical angle.', 'State both conditions and measure angles from the normal.'],
    ['physics', 'refraction|refractive index', 'Refraction', 'Light changes speed at a boundary. It bends toward the normal on entering a medium with a higher refractive index at nonzero incidence. For a given wavelength in vacuum, n = c/v.', 'Label the normal and distinguish the angles of incidence and refraction.'],
    ['physics', 'ohm|resistance|series circuit|parallel circuit', 'Electric circuits', 'For an ohmic resistor at constant temperature, V = IR. In series, current is the same and resistances add. In parallel, voltage is the same across branches and reciprocal resistances add.', 'State which quantity is common before calculating.'],
    ['physics', 'sound|frequency|wavelength|pitch|echo', 'Sound and waves', 'Sound in air is a longitudinal wave. Frequency relates to pitch, while amplitude relates to loudness. Wave speed is v = fλ; an echo is reflected sound.', 'Distinguish frequency from amplitude and state the medium.'],
    ['physics', 'heat|specific heat|calorimetry', 'Heat and temperature', 'Heat is energy transferred because of a temperature difference. For a temperature change without a phase change, Q = mcΔT. In an ideal insulated mixture, heat lost equals heat gained.', 'Identify mass, specific heat capacity and temperature change with units.'],
    ['physics', 'work|energy|power|moment', 'Work, energy and power', 'Work is force times displacement in the direction of the force. Kinetic energy is ½mv² and gravitational potential energy near Earth is mgh. Power is work divided by time. A moment is force times perpendicular distance from the pivot.', 'State the relevant formula and use the perpendicular distance for moments.'],
    ['physics', 'orbit|satellite|gravity', 'Gravity and orbits', 'Gravity pulls objects toward one another. A satellite in a circular orbit continually falls toward the planet while its sideways motion carries it around. Gravity supplies the centripetal force.', 'Draw the inward force and tangential velocity separately.'],
    ['math', 'quadratic|discriminant', 'Quadratic equations', 'A quadratic has the form ax² + bx + c = 0, with a ≠ 0. Its discriminant b² − 4ac determines the number of real roots. Positive gives two, zero gives one repeated root, and negative gives no real roots.', 'Write the equation in standard form before using the formula.'],
    ['math', 'slope|gradient|straight line|intercept', 'Straight lines', 'In y = mx + b, m is the slope and b is the y-intercept. The slope between two points is (y₂ − y₁)/(x₂ − x₁) when x₂ differs from x₁.', 'Use the same order of points in numerator and denominator.'],
    ['math', 'pythagor', 'Pythagoras’ theorem', 'In a right triangle, the square of the hypotenuse equals the sum of the squares of the other two sides, c² = a² + b².', 'Identify the side opposite the right angle first.'],
    ['math', 'probability|probable', 'Probability', 'For equally likely outcomes, P(E) = favourable outcomes / total outcomes. Probability is between 0 and 1. The probability of the complement is 1 − P(E).', 'List the sample space and check that outcomes are equally likely.'],
    ['math', 'trig|sine|cosine|tangent|sin\\b|cos\\b|tan\\b', 'Right triangle trigonometry', 'For an acute angle θ in a right triangle, sin θ = opposite/hypotenuse, cos θ = adjacent/hypotenuse and tan θ = opposite/adjacent.', 'Label the sides relative to the given angle.'],
    ['math', 'mean|median|mode|statistics', 'Statistics', 'The mean is the sum of values divided by their count. The median is the middle value after sorting, or the mean of the two middle values. The mode is the most frequent value.', 'Sort data for the median and check the number of values.'],
    ['math', 'arithmetic progression|geometric progression|sequence', 'Progressions', 'An arithmetic progression has a constant difference d and nth term a + (n − 1)d. A geometric progression has a constant ratio r and nth term ar^(n − 1).', 'Identify whether the difference or ratio stays constant.'],
    ['chemistry', 'ionic|covalent|bonding|chemical bond', 'Chemical bonding', 'An ionic bond is the electrostatic attraction between oppositely charged ions. A covalent bond involves shared electron pairs. A coordinate bond is a covalent bond in which one atom supplies the shared pair.', 'Describe electron transfer or sharing and the particles formed.'],
    ['chemistry', 'acid|base|neutralis|neutraliz|ph\\b', 'Acids and bases', 'Acids produce hydrogen ions in aqueous solution. Bases accept hydrogen ions, and alkalis produce hydroxide ions in water. In a typical acid–alkali neutralisation, salt and water form.', 'Write the balanced equation and identify the salt.'],
    ['chemistry', 'periodic|group|periodic table|atomic radius', 'Periodic trends', 'Across a period, effective nuclear charge generally increases and atomic radius generally decreases. Down a group, additional electron shells generally increase atomic radius. Trends have exceptions.', 'Compare shell count and nuclear attraction.'],
    ['chemistry', 'isotope|atomic number|mass number', 'Atomic structure', 'Atomic number is the number of protons. Mass number is protons plus neutrons. Isotopes have the same proton count and different neutron counts.', 'Find neutrons by subtracting atomic number from mass number.'],
    ['chemistry', 'oxidation|reduction|redox', 'Redox reactions', 'Oxidation is loss of electrons or an increase in oxidation state. Reduction is gain of electrons or a decrease in oxidation state. Both occur together in a redox reaction.', 'Track oxidation states before and after the reaction.'],
    ['chemistry', 'electrolysis|electrolyte', 'Electrolysis', 'An electric current drives chemical change in an electrolyte. Cations move toward the cathode, where reduction occurs. Anions move toward the anode, where oxidation occurs.', 'Identify the ions present and the electrode reactions.'],
    ['chemistry', 'mole|molar|stoichiometry', 'The mole', 'One mole contains approximately 6.022 × 10²³ entities. Use n = m/M to convert mass to moles, where M is molar mass. Balanced coefficients give mole ratios in a reaction.', 'Balance the equation first, then convert quantities to moles.']
  ];
  function answer(question, subject, chapter) {
    const raw = String(question || '').trim().slice(0, 3000);
    const s = normalize(raw);
    if (!raw) return { title: 'Question needed', answer: 'Type a question first.' };
    let solved = subject === 'math' ? mathAnswer(raw, s) :
      subject === 'physics' ? physicsAnswer(s) :
      subject === 'chemistry' ? chemistryAnswer(raw, s) : null;
    if (solved) return solved;
    // Avoid presenting a general concept note as the answer to an unsolved calculation.
    if (asks(s, 'find|calculate|determine|how many') &&
        (asks(s, '\\d') || asks(s, 'probability|chance'))) {
      return { title: 'Local tutor guidance', answer: 'I could not calculate this particular question reliably.\n\nTry stating one unknown, the given values and their units. For a probability problem, specify the possible outcomes and whether they are equally likely.' };
    }
    const match = [...focusedLessons, ...concepts].find(([sub, pattern]) => sub === subject && new RegExp(pattern, 'i').test(s));
    if (match) return { title: match[2], kind: 'concept',
      answer: match[2] + '\n\n' + match[3] + '\n\nExam tip\n' + match[4] };
    const focus = chapter ? ' For ' + chapter + ', start by identifying the given information and the principle involved.' : '';
    return { title: 'Local tutor guidance', answer: 'This question is outside the local tutor’s supported examples.' + focus +
      '\n\nTry a focused question with the values and units, or choose a chapter and explore its model. Supported examples include force and acceleration, Ohm’s law, wave speed, linear and quadratic equations, percentages, balancing simple equations, and molar mass.' };
  }
  return { answer, balanceEquation };
});
