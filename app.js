const topics = {
  projectile: {
    title: 'Projectile motion', tag: 'ENRICHMENT', subtitle: 'A launch through still air', axisX: 'DISTANCE →', axisY: 'HEIGHT ↑', legend: 'Projectile path', color: '#ff856f',
    idea: 'Try a steeper angle and compare the range.',
    explanation: 'The launch velocity has horizontal and vertical components. Gravity changes the vertical velocity while the horizontal velocity stays constant in this ideal model.',
    equation: 'x = v₀ cos(θ)t   ·   y = v₀ sin(θ)t − ½gt²', assumption: 'Ideal model · level ground · air resistance ignored',
    controls: [
      { key: 'speed', label: 'Launch speed', min: 8, max: 40, step: 1, unit: 'm/s', value: 22 },
      { key: 'angle', label: 'Launch angle', min: 15, max: 75, step: 1, unit: '°', value: 50 },
      { key: 'gravity', label: 'Gravity', min: 1.6, max: 20, step: 0.1, unit: 'm/s²', value: 9.8 }
    ]
  },
  orbit: {
    title: 'Gravity & orbits', tag: 'ENRICHMENT', subtitle: 'A satellite around a planet', axisX: 'ORBITAL DISTANCE →', axisY: 'PLANET CENTER ↑', legend: 'Satellite orbit', color: '#a68bff',
    idea: 'Raise the orbit and see how its period changes.',
    explanation: 'Gravity continually bends the satellite’s path toward the planet. In a circular orbit, gravity supplies the centripetal force needed to keep the satellite moving around the planet.',
    equation: 'v = √(GM/r)   ·   T = 2π√(r³/GM)', assumption: 'Circular orbit · spherical planet · no atmosphere or other bodies',
    controls: [
      { key: 'mass', label: 'Planet mass', min: 0.5, max: 5, step: 0.1, unit: 'Earth masses', value: 1.5 },
      { key: 'altitude', label: 'Orbit altitude', min: 300, max: 20000, step: 100, unit: 'km', value: 1200 }
    ]
  },
  waves: {
    title: 'Waves & sound', tag: 'WAVES', subtitle: 'A traveling sine wave', axisX: 'DISTANCE →', axisY: 'DISPLACEMENT ↑', legend: 'Wave shape', color: '#75b8ff',
    idea: 'Keep wavelength fixed and raise the frequency.',
    explanation: 'A traveling wave carries energy through a medium. Amplitude sets the size of the disturbance; frequency tells how many cycles pass each second.',
    equation: 'v = fλ   ·   y(x,t) = A sin(2π(x/λ − ft))', assumption: 'Ideal sinusoidal wave · medium is uniform · no energy loss',
    controls: [
      { key: 'amplitude', label: 'Amplitude', min: 0.25, max: 2, step: 0.05, unit: 'm', value: 1 },
      { key: 'frequency', label: 'Frequency', min: 0.5, max: 5, step: 0.1, unit: 'Hz', value: 2 },
      { key: 'wavelength', label: 'Wavelength', min: 1, max: 8, step: 0.1, unit: 'm', value: 3 }
    ]
  },
  circuits: {
    title: 'Electric circuits', tag: 'ELECTRICITY', subtitle: 'A battery connected to a resistor', axisX: 'CLOSED CIRCUIT →', axisY: '', legend: 'Electron flow', color: '#ffd27c',
    idea: 'Increase resistance and track what happens to current.',
    explanation: 'The battery provides a potential difference that drives charge around a closed loop. For an ohmic resistor, current is proportional to voltage and inversely proportional to resistance.',
    equation: 'V = IR   ·   P = VI = I²R', assumption: 'One ideal battery · one ohmic resistor · negligible wire resistance',
    controls: [
      { key: 'voltage', label: 'Battery voltage', min: 1.5, max: 24, step: 0.5, unit: 'V', value: 9 },
      { key: 'resistance', label: 'Resistance', min: 1, max: 30, step: 0.5, unit: 'Ω', value: 6 }
    ]
  },
  math: {
    title: 'Linear function explorer', tag: 'ALGEBRA', subtitle: 'See how slope and intercept shape a line', axisX: 'x →', axisY: 'y ↑', legend: 'y = mx + b', color: '#83e2bd',
    idea: 'Change the slope, then see how the line rotates around its intercept.',
    explanation: 'A linear function has a constant rate of change. The slope m tells how much y changes when x increases by one; the intercept b is where the line crosses the y-axis.',
    equation: 'y = mx + b', assumption: 'Straight line · x and y shown in coordinate units',
    controls: [
      { key: 'slope', label: 'Slope (m)', min: -5, max: 5, step: 0.1, unit: '', value: 1.5 },
      { key: 'intercept', label: 'Y-intercept (b)', min: -5, max: 5, step: 0.1, unit: '', value: 1 }
    ]
  },
  chemistry: {
    title: 'Balance a reaction', tag: 'CHEMISTRY', subtitle: 'Water formation · conserve every atom', axisX: 'REACTANTS → PRODUCTS', axisY: '', legend: 'Atom color = element', color: '#ff91a6',
    idea: 'Change one coefficient and check which atom count stops matching.',
    explanation: 'Chemical reactions rearrange atoms; they do not create or destroy them. Coefficients count molecules, so a balanced equation has the same number of each atom on both sides.',
    equation: 'aH₂ + bO₂ → cH₂O', assumption: 'Illustration of hydrogen and oxygen forming water · coefficients count molecules',
    controls: [
      { key: 'coeffH2', label: 'Hydrogen coefficient', min: 1, max: 4, step: 1, unit: ' H₂', value: 2 },
      { key: 'coeffO2', label: 'Oxygen coefficient', min: 1, max: 4, step: 1, unit: ' O₂', value: 1 },
      { key: 'coeffH2O', label: 'Water coefficient', min: 1, max: 4, step: 1, unit: ' H₂O', value: 2 }
    ]
  }
};

const state = { topic: 'projectile', values: {}, running: true, elapsed: 0, lastFrame: 0, dpr: 1, practiceVariant: 0, questionNumber: 1, currentQuestion: null };
const canvas = document.getElementById('simulationCanvas');
const ctx = canvas.getContext('2d');
const controlsList = document.getElementById('controlsList');
const resultsList = document.getElementById('resultsList');
const guideAnswer = document.getElementById('guideAnswer');
const questionInput = document.getElementById('questionInput');
const tutorHistory = [];
let localAIReady = false;
let tutorRequest = 0;
let tutorController = null;
let tutorWaitTimer = null;
const cancelTutor = document.getElementById('cancelTutor');
function endTutorWait(abort = false) {
  if (abort && tutorController) tutorController.abort();
  tutorController = null;
  if (tutorWaitTimer !== null) clearInterval(tutorWaitTimer);
  tutorWaitTimer = null;
  cancelTutor.hidden = true;
}
function readableTutorText(text) {
  return text.replace(/^#{1,6}\s*/gm, '').replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/^\s*[-*]\s+/gm, '• ').replace(/^\x60{3}[^\n]*\n?|^\x60{3}\s*$/gm, '').trim();
}
cancelTutor.addEventListener('click', () => {
  tutorRequest++;
  endTutorWait(true);
  document.getElementById('answerMode').textContent = 'WAIT STOPPED';
  guideAnswer.textContent = 'Stopped waiting. The local model may still be finishing in the background. You can ask again or choose Worked answers only.';
});
function rememberTutorExchange(question, answer) {
  tutorHistory.push({ role: 'user', content: question.slice(0, 1500) }, { role: 'assistant', content: answer.slice(0, 1500) });
  if (tutorHistory.length > 4) tutorHistory.splice(0, tutorHistory.length - 4);
}

function populateChapterOptions() {
  const classLevel = document.getElementById('classSelect').value;
  const subjectKey = document.getElementById('subjectSelect').value;
  const chapterSelect = document.getElementById('chapterSelect');
  const previousChapter = chapterSelect.value;
  const subject = window.ICSE_SYLLABUS.subjects[subjectKey];
  const chapters = subject ? (subject.classes[classLevel] || []) : [];
  chapterSelect.innerHTML = '<option value="">Any chapter</option>';
  chapters.forEach(chapter => {
    const option = document.createElement('option');
    option.value = chapter.title;
    option.textContent = chapter.title;
    chapterSelect.appendChild(option);
  });
  if (chapters.some(chapter => chapter.title === previousChapter)) chapterSelect.value = previousChapter;
}

async function updateTutorStatus() {
  const ready = !!window.STEMVizLocalTutor;
  const status = document.getElementById('connectionStatus');
  status.textContent = ready ? 'Free worked-answer tutor · local AI optional' : 'Local tutor could not load';
  if (!ready) document.getElementById('answerMode').textContent = 'SETUP NEEDED';
  if (location.protocol === 'file:') {
    status.textContent = 'Worked answers ready · open start-stemviz.cmd for local AI';
    return;
  }
  try {
    const response = await fetch('/api/status', { signal: AbortSignal.timeout(5000) });
    const data = await response.json();
    localAIReady = !!(response.ok && data.ai && data.ai.available);
    status.textContent = localAIReady ? 'Local AI ready · ' + data.ai.model : 'Worked answers ready · set up broader local AI below';
  } catch (_) {
    localAIReady = false;
    status.textContent = 'Worked answers ready · local AI unavailable';
  }
}

function tutorModelForQuestion(subject, question) {
  const text = question.toLowerCase();
  if (subject === 'math' && /graph|coordinate|slope|intercept|straight line|linear function|y\s*=/.test(text)) return 'math';
  if (subject === 'chemistry' && /balance.*water|water.*balance|h2o|hydrogen.*oxygen|oxygen.*hydrogen/.test(text)) return 'chemistry';
  if (subject !== 'physics') return null;
  if (/orbit|satellite|planet|moon|space/.test(text)) return 'orbit';
  if (/wave|sound|frequency|wavelength|pitch|amplitude/.test(text)) return 'waves';
  if (/circuit|voltage|current|resistor|resistance|electric|battery/.test(text)) return 'circuits';
  if (subject === 'physics' && /projectile|motion|launch|throw|angle|speed|height|range|acceleration|gravity/.test(text)) return 'projectile';
  return null;
}

async function askTutorQuestion(rawQuestion) {
  const question = rawQuestion.trim();
  if (!question) {
    guideAnswer.textContent = 'Type a question first. Include the values, units or diagram details when they matter.';
    questionInput.focus();
    return;
  }
  if (!window.STEMVizLocalTutor) {
    guideAnswer.textContent = 'The local tutor could not load. Open index.html from the STEMViz folder again.';
    return;
  }
  tutorRequest++;
  endTutorWait(true);
  const subject = document.getElementById('subjectSelect').value;
  const chapter = document.getElementById('chapterSelect').value;
  const selectedTopic = tutorModelForQuestion(subject, question);
  if (selectedTopic && state.topic !== selectedTopic) setTopic(selectedTopic);
  const reply = window.STEMVizLocalTutor.answer(question, subject, chapter);
  const mode = document.getElementById('tutorMode').value;
  const deeperConcept = reply.kind === 'concept' &&
    /\b(derive|proof|prove|in detail|more detail)\b/i.test(question);
  const followUp = /^(why[?!.]?$|how so[?!.]?$|explain more\b|what about\b)/i.test(question);
  const useAI = mode === 'ai' || (mode === 'auto' && localAIReady &&
    (reply.title === 'Local tutor guidance' || deeperConcept || followUp));
  const requestId = ++tutorRequest;
  if (useAI && localAIReady) {
    tutorController = new AbortController();
    const controller = tutorController;
    const started = Date.now();
    cancelTutor.hidden = false;
    tutorWaitTimer = setInterval(() => {
      const seconds = Math.floor((Date.now() - started) / 1000);
      guideAnswer.textContent = 'The local AI is still preparing an explanation (' + seconds + ' seconds). You can stop waiting or use Worked answers only.';
    }, 15000);
    document.getElementById('answerMode').textContent = 'LOCAL AI · THINKING';
    guideAnswer.textContent = 'The local AI is preparing an explanation. This may take a little time.';
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, subject, chapter, classLevel: document.getElementById('classSelect').value,
          mode: 'ai', history: tutorHistory.slice(-4) })
      });
      const data = await response.json();
      if (requestId !== tutorRequest) return;
      if (!response.ok || !data.answer) throw Error(data.error || 'Local AI could not answer.');
      guideAnswer.textContent = readableTutorText(data.answer);
      document.getElementById('answerMode').textContent = 'LOCAL AI · CHECK WORK';
      rememberTutorExchange(question, data.answer);
    } catch (error) {
      if (requestId !== tutorRequest) return;
      guideAnswer.textContent = error.message + '\n\nWorked-answer mode remains available.';
      document.getElementById('answerMode').textContent = 'LOCAL AI UNAVAILABLE';
    } finally {
      if (requestId === tutorRequest) endTutorWait();
    }
    guideAnswer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  if (mode === 'ai' && !localAIReady) {
    guideAnswer.textContent = 'Local AI is not ready. Open start-stemviz.cmd and follow the setup steps under “Set up broader local AI”.';
    document.getElementById('answerMode').textContent = 'SETUP NEEDED';
    return;
  }
  guideAnswer.textContent = reply.answer;
  if (reply.title !== 'Local tutor guidance') rememberTutorExchange(question, reply.answer);
  document.getElementById('answerMode').textContent = 'LOCAL TUTOR · CHECK WORK';
  guideAnswer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setTopic(topic, answer) {
  if (!topics[topic]) return;
  if (state.topic !== topic) {
    tutorHistory.length = 0;
    if (tutorController) {
      tutorRequest++;
      endTutorWait(true);
    }
  }
  state.topic = topic;
  state.values = {};
  topics[topic].controls.forEach(control => { state.values[control.key] = control.value; });
  state.elapsed = 0;
  const model = topics[topic];
  document.getElementById('labTitle').textContent = model.title;
  document.getElementById('topicTag').textContent = model.tag;
  document.getElementById('visualSubtitle').textContent = model.subtitle;
  document.getElementById('axisX').textContent = model.axisX;
  document.getElementById('axisY').textContent = model.axisY;
  document.getElementById('axisY').style.display = model.axisY ? '' : 'none';
  document.getElementById('legendText').textContent = model.legend;
  document.getElementById('legendDot').style.background = model.color;
  document.getElementById('legendDot').style.color = model.color;
  document.getElementById('explanationText').textContent = model.explanation;
  document.getElementById('equationText').textContent = model.equation;
  document.getElementById('assumptionText').textContent = model.assumption;
  document.getElementById('experimentIdea').textContent = model.idea;
  document.querySelectorAll('.model-link').forEach(button => button.classList.toggle('selected', button.dataset.topic === topic));
  const topicSubjects = { projectile: 'physics', orbit: 'physics', waves: 'physics', circuits: 'physics', math: 'math', chemistry: 'chemistry' };
  const subjectSelect = document.getElementById('subjectSelect');
  if (subjectSelect) {
    subjectSelect.value = topicSubjects[topic];
    populateChapterOptions();
  }
  buildControls();
  updateReadout();
  updatePlayButton();
  if (answer) {
    guideAnswer.textContent = answer;
    document.getElementById('answerMode').textContent = 'MODEL TIP';
  }
  drawFrame();
}

function buildControls() {
  controlsList.innerHTML = '';
  topics[state.topic].controls.forEach(control => {
    const row = document.createElement('div');
    row.className = 'control-row';
    row.innerHTML = '<div class="control-meta"><label for="control-' + control.key + '">' + control.label + '</label><span class="control-value" id="value-' + control.key + '"></span></div>' +
      '<input type="range" id="control-' + control.key + '" min="' + control.min + '" max="' + control.max + '" step="' + control.step + '" value="' + state.values[control.key] + '">' +
      '<div class="control-bounds"><span>' + formatNumber(control.min) + ' ' + control.unit + '</span><span>' + formatNumber(control.max) + ' ' + control.unit + '</span></div>';
    controlsList.appendChild(row);
    const slider = row.querySelector('input');
    slider.addEventListener('input', () => {
      state.values[control.key] = Number(slider.value);
      state.elapsed = 0;
      updateReadout();
      updateGuideFromModel();
      drawFrame();
    });
  });
  updateControlLabels();
}

function formatNumber(value, digits) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: digits === undefined ? 1 : digits });
}

function updateControlLabels() {
  topics[state.topic].controls.forEach(control => {
    const value = state.values[control.key];
    const slider = document.getElementById('control-' + control.key);
    const label = document.getElementById('value-' + control.key);
    if (!slider || !label) return;
    const digits = control.step < 1 ? 1 : 0;
    label.textContent = formatNumber(value, digits) + ' ' + control.unit;
    const fill = (value - control.min) / (control.max - control.min) * 100;
    slider.style.setProperty('--fill', fill + '%');
  });
}

function calculate() {
  const v = state.values;
  if (state.topic === 'projectile') {
    const radians = v.angle * Math.PI / 180;
    const flight = 2 * v.speed * Math.sin(radians) / v.gravity;
    const range = v.speed * v.speed * Math.sin(2 * radians) / v.gravity;
    const height = Math.pow(v.speed * Math.sin(radians), 2) / (2 * v.gravity);
    return [
      ['Flight time', formatNumber(flight, 2) + ' s'], ['Max height', formatNumber(height, 1) + ' m'], ['Range', formatNumber(range, 1) + ' m']
    ];
  }
  if (state.topic === 'orbit') {
    const earthMu = 3.986004418e14;
    const earthRadius = 6371e3;
    const radius = earthRadius + v.altitude * 1000;
    const mu = earthMu * v.mass;
    const speed = Math.sqrt(mu / radius);
    const period = 2 * Math.PI * Math.sqrt(Math.pow(radius, 3) / mu);
    return [
      ['Orbital speed', formatNumber(speed / 1000, 2) + ' km/s'], ['Period', formatPeriod(period)], ['Altitude', formatNumber(v.altitude, 0) + ' km']
    ];
  }
  if (state.topic === 'waves') {
    return [
      ['Wave speed', formatNumber(v.frequency * v.wavelength, 2) + ' m/s'], ['Period', formatNumber(1 / v.frequency, 2) + ' s'], ['Amplitude', formatNumber(v.amplitude, 2) + ' m']
    ];
  }
  if (state.topic === 'math') {
    const xIntercept = v.slope === 0 ? (v.intercept === 0 ? 'All x' : 'None') : formatNumber(-v.intercept / v.slope, 2);
    return [
      ['Slope', formatNumber(v.slope, 1)], ['Y-intercept', formatNumber(v.intercept, 1)], ['X-intercept', xIntercept]
    ];
  }
  if (state.topic === 'chemistry') {
    const hLeft = 2 * v.coeffH2;
    const oLeft = 2 * v.coeffO2;
    const hRight = 2 * v.coeffH2O;
    const oRight = v.coeffH2O;
    const balanced = hLeft === hRight && oLeft === oRight;
    return [
      ['Hydrogen atoms', hLeft + ' → ' + hRight], ['Oxygen atoms', oLeft + ' → ' + oRight], ['Balance check', balanced ? 'Balanced' : 'Not balanced']
    ];
  }
  const current = v.voltage / v.resistance;
  const power = v.voltage * current;
  return [
    ['Current', formatNumber(current, 2) + ' A'], ['Power', formatNumber(power, 2) + ' W'], ['Resistance', formatNumber(v.resistance, 1) + ' Ω']
  ];
}

function formatPeriod(seconds) {
  if (seconds >= 3600) return formatNumber(seconds / 3600, 2) + ' h';
  return formatNumber(seconds / 60, 1) + ' min';
}

function updateReadout() {
  updateControlLabels();
  const values = calculate();
  resultsList.innerHTML = values.map(item => '<div class="result-cell"><span>' + item[0] + '</span><strong>' + item[1] + '</strong></div>').join('');
  if (state.topic === 'math') {
    const slope = state.values.slope, intercept = state.values.intercept;
    const sign = intercept < 0 ? ' − ' : ' + ';
    document.getElementById('equationText').textContent = 'y = ' + formatNumber(slope, 1) + 'x' + sign + formatNumber(Math.abs(intercept), 1);
  } else if (state.topic === 'chemistry') {
    document.getElementById('equationText').textContent = state.values.coeffH2 + 'H₂ + ' + state.values.coeffO2 + 'O₂ → ' + state.values.coeffH2O + 'H₂O';
  }
  const label = state.running ? 'Simulation running' : 'Simulation paused';
  document.getElementById('runStatus').textContent = label;
  refreshPracticeQuestion();
}

function makePracticeQuestion() {
  const v = state.values;
  const variant = state.practiceVariant % 2;
  if (state.topic === 'projectile') {
    const angle = v.angle * Math.PI / 180;
    if (variant === 0) {
      const range = v.speed * v.speed * Math.sin(2 * angle) / v.gravity;
      return {
        kind: 'number', answer: range, unit: 'm', marks: 3, unitMarks: 1,
        prompt: 'Using the current values (v₀ = ' + formatNumber(v.speed, 1) + ' m/s, θ = ' + formatNumber(v.angle, 1) + '°, g = ' + formatNumber(v.gravity, 1) + ' m/s²), calculate the horizontal range. Include units.',
        hint: 'Resolve the launch into horizontal and vertical components, or use R = v₀² sin(2θ) / g. Check that your calculator is in degree mode.',
        steps: ['Choose the range equation: R = v₀² sin(2θ) / g.', 'Substitute the displayed speed, angle, and gravitational acceleration.', 'Evaluate and state the range in metres.'],
        markScheme: '1 mark for the correct equation; 1 for substitution; 1 for a suitable answer with units.'
      };
    }
    const time = 2 * v.speed * Math.sin(angle) / v.gravity;
    return {
      kind: 'number', answer: time, unit: 's', marks: 3, unitMarks: 1,
      prompt: 'Using the current values, calculate the total flight time before the projectile returns to its launch height. Include units.',
      hint: 'At the same landing height, the vertical displacement is zero: t = 2v₀ sin(θ) / g.',
      steps: ['Use the vertical motion equation: t = 2v₀ sin(θ) / g.', 'Substitute v₀ = ' + formatNumber(v.speed, 2) + ' m/s, θ = ' + formatNumber(v.angle, 1) + '°, and g = ' + formatNumber(v.gravity, 2) + ' m/s².', 'Calculate the time and give it in seconds.'],
      markScheme: '1 mark for the equation; 1 for substitution; 1 for the answer with seconds.'
    };
  }
  if (state.topic === 'orbit') {
    const mu = 3.986004418e14 * v.mass;
    const radius = 6371e3 + v.altitude * 1000;
    if (variant === 0) {
      const speed = Math.sqrt(mu / radius) / 1000;
      return {
        kind: 'number', answer: speed, unit: 'km/s', marks: 3, unitMarks: 1,
        prompt: 'Calculate the circular orbital speed using the current planet mass and altitude. State your answer in km/s.',
        hint: 'First find orbital radius from the planet centre: r = 6371 km + altitude. Then use v = √(GM/r).',
        steps: ['Convert r to metres and use GM = ' + formatNumber(3.986004418e14 * v.mass, 0) + ' m³/s².', 'Substitute into v = √(GM/r).', 'Convert the result from m/s to km/s and include units.'],
        markScheme: '1 mark for the radius and units; 1 for using v = √(GM/r); 1 for the answer in km/s.'
      };
    }
    const periodMinutes = 2 * Math.PI * Math.sqrt(Math.pow(radius, 3) / mu) / 60;
    return {
      kind: 'number', answer: periodMinutes, unit: 'min', marks: 3, unitMarks: 1,
      prompt: 'Calculate the orbital period for the current circular orbit. Give your answer in minutes.',
      hint: 'Use T = 2π√(r³/GM). Convert the orbit radius to metres, then convert seconds to minutes.',
      steps: ['Find r = Earth radius + altitude, in metres.', 'Substitute into T = 2π√(r³/GM).', 'Convert seconds to minutes and state the unit.'],
      markScheme: '1 mark for the correct radius; 1 for the period equation; 1 for a converted answer with units.'
    };
  }
  if (state.topic === 'waves') {
    if (variant === 0) {
      const speed = v.frequency * v.wavelength;
      return {
        kind: 'number', answer: speed, unit: 'm/s', marks: 3, unitMarks: 1,
        prompt: 'A wave has frequency ' + formatNumber(v.frequency, 1) + ' Hz and wavelength ' + formatNumber(v.wavelength, 1) + ' m. Calculate its speed.',
        hint: 'Use v = fλ. Frequency is measured in hertz, which means cycles per second.',
        steps: ['Choose v = fλ.', 'Substitute the displayed frequency and wavelength.', 'Calculate and state the result in m/s.'],
        markScheme: '1 mark for the equation; 1 for substitution; 1 for the answer with units.'
      };
    }
    const period = 1 / v.frequency;
    return {
      kind: 'number', answer: period, unit: 's', marks: 2, unitMarks: 1,
      prompt: 'The current wave frequency is ' + formatNumber(v.frequency, 1) + ' Hz. Calculate its period.',
      hint: 'Period is the time for one cycle: T = 1/f.',
      steps: ['Use T = 1/f.', 'Substitute the frequency and calculate seconds per cycle.'],
      markScheme: '1 mark for T = 1/f; 1 for the answer with seconds.'
    };
  }
  if (state.topic === 'circuits') {
    if (variant === 0) {
      const current = v.voltage / v.resistance;
      return {
        kind: 'number', answer: current, unit: 'A', marks: 3, unitMarks: 1,
        prompt: 'A ' + formatNumber(v.voltage, 1) + ' V supply is connected to a ' + formatNumber(v.resistance, 1) + ' Ω resistor. Calculate the current.',
        hint: 'Use Ohm’s law, V = IR. Rearrange it to make I the subject.',
        steps: ['Rearrange V = IR to I = V/R.', 'Substitute the displayed voltage and resistance.', 'Give the current in amperes (A).'],
        markScheme: '1 mark for rearranging Ohm’s law; 1 for substitution; 1 for the answer with amperes.'
      };
    }
    const power = v.voltage * v.voltage / v.resistance;
    return {
      kind: 'number', answer: power, unit: 'W', marks: 3, unitMarks: 1,
      prompt: 'Calculate the power dissipated by the current resistor using the displayed voltage and resistance.',
      hint: 'You can use P = V²/R. Power is measured in watts.',
      steps: ['Choose P = V²/R.', 'Substitute the displayed voltage and resistance.', 'Calculate and state the power in watts (W).'],
      markScheme: '1 mark for the power equation; 1 for substitution; 1 for the answer with watts.'
    };
  }
  if (state.topic === 'math') {
    const x = variant === 0 ? 3 : -2;
    const y = v.slope * x + v.intercept;
    return {
      kind: 'number', answer: y, unit: '', marks: 2, unitMarks: 0,
      prompt: 'The current line is y = ' + formatNumber(v.slope, 1) + 'x ' + (v.intercept < 0 ? '− ' : '+ ') + formatNumber(Math.abs(v.intercept), 1) + '. Calculate y when x = ' + x + '.',
      hint: 'Substitute the given x-value into y = mx + b. Keep the sign of x and the intercept.',
      steps: ['Identify m = ' + formatNumber(v.slope, 1) + ' and b = ' + formatNumber(v.intercept, 1) + '.', 'Substitute x = ' + x + ' into y = mx + b.', 'Evaluate carefully, including negative signs.'],
      markScheme: '1 mark for correct substitution; 1 mark for the correct value of y.'
    };
  }
  if (variant === 0) {
    return {
      kind: 'coefficients', answer: [2, 1, 2], unit: '', marks: 2, unitMarks: 0,
      prompt: 'Balance H₂ + O₂ → H₂O using the smallest whole-number coefficients. Enter them in order: H₂, O₂, H₂O.',
      hint: 'O₂ has two oxygen atoms. Put 2 before H₂O to make two oxygen atoms on the product side, then balance hydrogen.',
      steps: ['Balance oxygen: put 2 before H₂O so there are two O atoms on each side.', 'There are now four H atoms on the right, so put 2 before H₂.', 'Check: H = 4 on each side and O = 2 on each side.'],
      markScheme: '1 mark for coefficients that balance both elements; 1 mark for the smallest whole-number ratio 2:1:2.'
    };
  }
  const oxygenProducts = v.coeffH2O;
  return {
    kind: 'number', answer: oxygenProducts, unit: '', marks: 1, unitMarks: 0,
    prompt: 'For the current equation, how many oxygen atoms are on the product side? The water coefficient is ' + v.coeffH2O + '.',
    hint: 'Each H₂O molecule contains one oxygen atom. Multiply the number of water molecules by the coefficient.',
    steps: ['Read the H₂O coefficient from the model.', 'Each water molecule contributes one O atom, so the product-side oxygen count equals that coefficient.'],
    markScheme: '1 mark for multiplying the water coefficient by one oxygen atom per molecule.'
  };
}

function refreshPracticeQuestion() {
  const question = makePracticeQuestion();
  state.currentQuestion = question;
  document.getElementById('questionNumber').textContent = 'Q' + state.questionNumber;
  document.getElementById('examMarks').textContent = question.marks + (question.marks === 1 ? ' MARK' : ' MARKS');
  document.getElementById('examQuestion').textContent = question.prompt;
  document.getElementById('examHintText').textContent = question.hint;
  document.getElementById('markSchemeText').textContent = question.markScheme;
  document.getElementById('examAnswer').value = '';
  document.getElementById('examAnswer').placeholder = question.kind === 'coefficients' ? 'For example: 2, 1, 2' : question.unit ? 'Enter a value in ' + question.unit : 'Enter your answer';
  document.getElementById('examFeedback').hidden = true;
  document.getElementById('examFeedback').classList.remove('incorrect');
  document.getElementById('examHint').hidden = true;
  document.getElementById('examSolution').hidden = true;
  document.getElementById('hintButton').textContent = 'Show a hint';
  document.getElementById('solutionButton').textContent = 'Show worked solution';
  const list = document.getElementById('solutionSteps');
  list.innerHTML = '';
  question.steps.forEach(step => {
    const item = document.createElement('li');
    item.textContent = step;
    list.appendChild(item);
  });
}

function updateGuideFromModel() {
  const values = calculate();
  document.getElementById('answerMode').textContent = 'MODEL READOUT';
  if (state.topic === 'projectile') {
    guideAnswer.textContent = 'With these settings, the ideal model predicts a range of ' + values[2][1] + ' and a flight time of ' + values[0][1] + '. Try changing one control at a time to see which variable matters most.';
  } else if (state.topic === 'orbit') {
    guideAnswer.textContent = 'At this altitude, the circular-orbit estimate is ' + values[0][1] + ' with a period of ' + values[1][1] + '. The calculation assumes a spherical planet and a circular orbit.';
  } else if (state.topic === 'waves') {
    guideAnswer.textContent = 'These settings give a wave speed of ' + values[0][1] + ' and a period of ' + values[1][1] + '. Frequency and wavelength both affect wave speed in this model.';
  } else if (state.topic === 'math') {
    guideAnswer.textContent = 'The line is ' + document.getElementById('equationText').textContent + '. Its slope is ' + values[0][1] + ' and its y-intercept is ' + values[1][1] + '.';
  } else if (state.topic === 'chemistry') {
    guideAnswer.textContent = 'There are ' + values[0][1] + ' hydrogen atoms and ' + values[1][1] + ' oxygen atoms on the left and right. Adjust the coefficients until both counts match.';
  } else {
    guideAnswer.textContent = 'The model predicts ' + values[0][1] + ' of current and ' + values[1][1] + ' of resistor power. Change either voltage or resistance and compare.';
  }
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * state.dpr);
  canvas.height = Math.round(rect.height * state.dpr);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  drawFrame();
}

function drawGrid(width, height, plot) {
  ctx.save();
  ctx.strokeStyle = '#ffffff0a';
  ctx.lineWidth = 1;
  for (let x = plot.left; x < width - plot.right; x += 34) {
    ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, plot.top); ctx.lineTo(Math.round(x) + .5, height - plot.bottom); ctx.stroke();
  }
  for (let y = plot.top; y < height - plot.bottom; y += 30) {
    ctx.beginPath(); ctx.moveTo(plot.left, Math.round(y) + .5); ctx.lineTo(width - plot.right, Math.round(y) + .5); ctx.stroke();
  }
  ctx.restore();
}

function drawFrame() {
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width, height = rect.height;
  if (!width || !height) return;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#151923'; ctx.fillRect(0, 0, width, height);
  const plot = { left: 42, right: 17, top: 18, bottom: 29 };
  drawGrid(width, height, plot);
  if (state.topic === 'projectile') drawProjectile(width, height, plot);
  else if (state.topic === 'orbit') drawOrbit(width, height, plot);
  else if (state.topic === 'waves') drawWave(width, height, plot);
  else if (state.topic === 'circuits') drawCircuit(width, height, plot);
  else if (state.topic === 'math') drawMath(width, height, plot);
  else drawChemistry(width, height, plot);
}

function drawProjectile(width, height, plot) {
  const v = state.values, angle = v.angle * Math.PI / 180;
  const flight = 2 * v.speed * Math.sin(angle) / v.gravity;
  const range = v.speed * v.speed * Math.sin(2 * angle) / v.gravity;
  const maxHeight = Math.pow(v.speed * Math.sin(angle), 2) / (2 * v.gravity);
  const usableW = width - plot.left - plot.right;
  const usableH = height - plot.top - plot.bottom;
  const scaleX = usableW / (range * 1.14);
  const scaleY = usableH / (maxHeight * 1.35);
  const scale = Math.min(scaleX, scaleY);
  const groundY = height - plot.bottom - 4;
  const originX = plot.left + 9;
  const pointAt = time => ({ x: originX + v.speed * Math.cos(angle) * time * scale, y: groundY - (v.speed * Math.sin(angle) * time - .5 * v.gravity * time * time) * scale });
  ctx.strokeStyle = '#7a8190'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(plot.left, groundY + .5); ctx.lineTo(width - plot.right, groundY + .5); ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) { const p = pointAt(flight * i / 64); if (!i) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }
  ctx.strokeStyle = '#ff856f66'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); ctx.stroke(); ctx.setLineDash([]);
  const t = (state.elapsed * .55) % Math.max(flight, .1);
  const p = pointAt(t);
  ctx.beginPath(); ctx.moveTo(originX, groundY); ctx.lineTo(p.x, groundY); ctx.strokeStyle = '#ff856f33'; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]);
  glowDot(p.x, p.y, '#ff856f', 5);
  glowDot(originX, groundY, '#d6d9e2', 2.4);
  ctx.fillStyle = '#8991a2'; ctx.font = '9px DM Sans, sans-serif'; ctx.fillText('0', plot.left - 17, groundY + 3); ctx.fillText(formatNumber(range, 0) + ' m', Math.max(originX + 24, p.x - 4), groundY + 16);
}

function drawOrbit(width, height, plot) {
  const v = state.values;
  const cx = width / 2, cy = (height - plot.bottom + plot.top) / 2;
  const orbitR = Math.min((width - plot.left - plot.right) * .38, (height - plot.top - plot.bottom) * .37);
  const planetR = Math.max(19, Math.min(29, orbitR * .2));
  ctx.beginPath(); ctx.arc(cx, cy, orbitR, 0, Math.PI * 2); ctx.setLineDash([4, 5]); ctx.strokeStyle = '#a68bff66'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
  const gradient = ctx.createRadialGradient(cx - planetR * .3, cy - planetR * .35, 2, cx, cy, planetR * 1.2);
  gradient.addColorStop(0, '#ffdcb8'); gradient.addColorStop(.4, '#bd80be'); gradient.addColorStop(1, '#463c78');
  ctx.beginPath(); ctx.arc(cx, cy, planetR, 0, Math.PI * 2); ctx.fillStyle = gradient; ctx.shadowColor = '#ad91ff77'; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0;
  const theta = state.elapsed * .7;
  const sx = cx + orbitR * Math.cos(theta), sy = cy + orbitR * Math.sin(theta);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(sx, sy); ctx.strokeStyle = '#ddd2ff44'; ctx.stroke();
  glowDot(sx, sy, '#c8b5ff', 5.5);
  ctx.fillStyle = '#b6adc9'; ctx.font = '9px DM Sans, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PLANET · ' + formatNumber(v.mass, 1) + ' M⊕', cx, cy + planetR + 16); ctx.textAlign = 'left';
}

function drawWave(width, height, plot) {
  const v = state.values;
  const mid = (plot.top + height - plot.bottom) / 2;
  const usableW = width - plot.left - plot.right;
  const amplitudePx = Math.min((height - plot.top - plot.bottom) * .33, v.amplitude * 35);
  const wavelengthPx = usableW * Math.min(.85, v.wavelength / 9);
  ctx.strokeStyle = '#71798b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(plot.left, mid); ctx.lineTo(width - plot.right, mid); ctx.stroke();
  const phase = state.elapsed * v.frequency * Math.PI * .8;
  ctx.beginPath();
  for (let x = 0; x <= usableW; x += 2) {
    const y = mid - amplitudePx * Math.sin((x / wavelengthPx) * Math.PI * 2 - phase);
    if (x === 0) ctx.moveTo(plot.left + x, y); else ctx.lineTo(plot.left + x, y);
  }
  ctx.strokeStyle = '#75b8ff'; ctx.lineWidth = 2; ctx.shadowColor = '#75b8ff77'; ctx.shadowBlur = 9; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(plot.left + 12, mid); ctx.lineTo(plot.left + 12, mid - amplitudePx); ctx.strokeStyle = '#bddcff88'; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#a9cfff'; ctx.font = '9px DM Sans, sans-serif'; ctx.fillText('A', plot.left + 17, mid - amplitudePx / 2);
  ctx.fillStyle = '#8b93a4'; ctx.fillText('λ', plot.left + Math.min(wavelengthPx, usableW - 20), mid + 14);
}

function drawMath(width, height, plot) {
  const slope = state.values.slope, intercept = state.values.intercept;
  const left = plot.left + 9, right = width - plot.right - 7;
  const top = plot.top + 8, bottom = height - plot.bottom - 8;
  const xMin = -6, xMax = 6, yMin = -6, yMax = 6;
  const mapX = x => left + (x - xMin) / (xMax - xMin) * (right - left);
  const mapY = y => bottom - (y - yMin) / (yMax - yMin) * (bottom - top);
  ctx.save();
  ctx.strokeStyle = '#81899a55'; ctx.lineWidth = 1;
  for (let x = -6; x <= 6; x++) {
    const px = mapX(x);
    ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, bottom); ctx.stroke();
  }
  for (let y = -6; y <= 6; y++) {
    const py = mapY(y);
    ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(right, py); ctx.stroke();
  }
  ctx.strokeStyle = '#aeb5c4'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(mapX(0), top); ctx.lineTo(mapX(0), bottom); ctx.moveTo(left, mapY(0)); ctx.lineTo(right, mapY(0)); ctx.stroke();
  ctx.fillStyle = '#8d95a6'; ctx.font = '8px DM Sans, sans-serif'; ctx.textAlign = 'center';
  for (let x = -6; x <= 6; x += 2) ctx.fillText(String(x), mapX(x), mapY(0) + 12);
  ctx.textAlign = 'left';
  ctx.save(); ctx.beginPath(); ctx.rect(left, top, right - left, bottom - top); ctx.clip();
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const x = xMin + (xMax - xMin) * i / 100;
    const y = slope * x + intercept;
    if (i === 0) ctx.moveTo(mapX(x), mapY(y)); else ctx.lineTo(mapX(x), mapY(y));
  }
  ctx.strokeStyle = '#83e2bd'; ctx.lineWidth = 2.2; ctx.shadowColor = '#83e2bd77'; ctx.shadowBlur = 8; ctx.stroke(); ctx.shadowBlur = 0;
  const movingX = xMin + ((state.elapsed * .5) % 1) * (xMax - xMin);
  const movingY = slope * movingX + intercept;
  if (movingY >= yMin && movingY <= yMax) glowDot(mapX(movingX), mapY(movingY), '#c8ffe9', 4);
  if (slope !== 0) {
    const root = -intercept / slope;
    if (root >= xMin && root <= xMax) glowDot(mapX(root), mapY(0), '#b7f5dc', 3.5);
  }
  ctx.restore(); ctx.restore();
  ctx.fillStyle = '#a8b2bd'; ctx.font = '9px DM Sans, sans-serif';
  ctx.fillText('y = ' + formatNumber(slope, 1) + 'x ' + (intercept < 0 ? '− ' : '+ ') + formatNumber(Math.abs(intercept), 1), left + 5, top + 12);
}

function drawChemistry(width, height, plot) {
  const v = state.values;
  const left = plot.left + 5, right = width - plot.right - 5, mid = (left + right) / 2;
  const top = plot.top + 30, bottom = height - plot.bottom - 18;
  const rowTop = top + 43, rowBottom = bottom - 44;
  ctx.fillStyle = '#aeb4c2'; ctx.font = '600 9px DM Sans, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('REACTANTS', (left + mid) / 2, top);
  ctx.fillText('PRODUCTS', (mid + right) / 2, top);
  ctx.fillStyle = '#ffb0be'; ctx.font = '8px DM Sans, sans-serif';
  ctx.fillText(v.coeffH2 + ' H₂ molecules', (left + mid) / 2, rowTop - 14);
  ctx.fillText(v.coeffO2 + ' O₂ molecules', (left + mid) / 2, rowBottom - 14);
  ctx.fillText(v.coeffH2O + ' H₂O molecules', (mid + right) / 2, (rowTop + rowBottom) / 2 - 15);
  drawMoleculeRow('H2', v.coeffH2, left, mid, rowTop);
  drawMoleculeRow('O2', v.coeffO2, left, mid, rowBottom);
  drawMoleculeRow('H2O', v.coeffH2O, mid, right, (rowTop + rowBottom) / 2 + 2);
  ctx.strokeStyle = '#858d9d'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(mid - 12, bottom + 1); ctx.lineTo(mid + 12, bottom + 1); ctx.moveTo(mid + 7, bottom - 4); ctx.lineTo(mid + 12, bottom + 1); ctx.lineTo(mid + 7, bottom + 6); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#858d9d'; ctx.font = '8px DM Sans, sans-serif';
  ctx.fillText('H = ' + (2 * v.coeffH2) + ' · O = ' + (2 * v.coeffO2), left, bottom + 15);
  ctx.textAlign = 'right'; ctx.fillText('H = ' + (2 * v.coeffH2O) + ' · O = ' + v.coeffH2O, right, bottom + 15);
  ctx.textAlign = 'left';
}

function drawMoleculeRow(formula, count, left, right, y) {
  const area = right - left;
  const spacing = area / (count + 1);
  for (let i = 0; i < count; i++) {
    const x = left + spacing * (i + 1);
    if (formula === 'H2') {
      moleculeBond(x - 5, y, x + 5, y);
      glowDot(x - 6, y, '#d9f1ff', 5);
      glowDot(x + 6, y, '#d9f1ff', 5);
    } else if (formula === 'O2') {
      moleculeBond(x - 6, y, x + 6, y);
      glowDot(x - 6, y, '#ff8f9d', 6);
      glowDot(x + 6, y, '#ff8f9d', 6);
    } else {
      moleculeBond(x, y, x - 7, y - 7);
      moleculeBond(x, y, x + 7, y - 7);
      glowDot(x, y, '#ff8f9d', 7);
      glowDot(x - 8, y - 8, '#d9f1ff', 4.5);
      glowDot(x + 8, y - 8, '#d9f1ff', 4.5);
    }
  }
}

function moleculeBond(x1, y1, x2, y2) {
  ctx.save(); ctx.strokeStyle = '#d2d8e488'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}

function drawCircuit(width, height, plot) {
  const v = state.values;
  const left = plot.left + 29, right = width - plot.right - 29;
  const top = plot.top + 37, bottom = height - plot.bottom - 36;
  const midX = (left + right) / 2, resistorW = 67, resistorH = 24;
  ctx.strokeStyle = '#9da5b5'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(midX - resistorW / 2, top); ctx.moveTo(midX + resistorW / 2, top); ctx.lineTo(right, top); ctx.lineTo(right, bottom); ctx.lineTo(left, bottom); ctx.lineTo(left, top); ctx.stroke();
  ctx.fillStyle = '#212735'; ctx.strokeStyle = '#ffd27c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(midX - resistorW / 2, top - resistorH / 2, resistorW, resistorH, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe4a8'; ctx.font = '10px DM Sans, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('R = ' + formatNumber(v.resistance, 1) + ' Ω', midX, top + 4);
  const batteryX = left, batteryY = (top + bottom) / 2;
  ctx.strokeStyle = '#ffd27c'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(batteryX - 7, batteryY - 13); ctx.lineTo(batteryX - 7, batteryY + 13); ctx.moveTo(batteryX + 2, batteryY - 8); ctx.lineTo(batteryX + 2, batteryY + 8); ctx.stroke();
  ctx.fillStyle = '#b6a775'; ctx.font = '9px DM Sans, sans-serif'; ctx.fillText(formatNumber(v.voltage, 1) + ' V', batteryX + 19, batteryY + 3);
  const points = [
    { x: left + 8, y: top }, { x: right - 8, y: top }, { x: right, y: top + (bottom - top) * .35 }, { x: right, y: bottom - 3 }, { x: left + 24, y: bottom }, { x: left, y: bottom - (bottom - top) * .35 }
  ];
  const pathLength = 2 * ((right - left) + (bottom - top));
  const offset = state.elapsed * (65 + 65 * Math.min(1, v.voltage / 24));
  for (let i = 0; i < 7; i++) {
    const distance = ((offset + i * pathLength / 7) % pathLength + pathLength) % pathLength;
    const point = pointOnCircuit(distance, left, right, top, bottom);
    glowDot(point.x, point.y, '#ffd27c', 3.2);
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#9098a8'; ctx.font = '8px DM Sans, sans-serif'; ctx.fillText('Charge flow', left + 13, bottom + 18);
}

function pointOnCircuit(distance, left, right, top, bottom) {
  const segments = [
    { x1: left, y1: top, x2: right, y2: top, length: right - left },
    { x1: right, y1: top, x2: right, y2: bottom, length: bottom - top },
    { x1: right, y1: bottom, x2: left, y2: bottom, length: right - left },
    { x1: left, y1: bottom, x2: left, y2: top, length: bottom - top }
  ];
  for (const segment of segments) {
    if (distance <= segment.length) {
      const fraction = distance / segment.length;
      return { x: segment.x1 + (segment.x2 - segment.x1) * fraction, y: segment.y1 + (segment.y2 - segment.y1) * fraction };
    }
    distance -= segment.length;
  }
  return { x: left, y: top };
}

function glowDot(x, y, color, radius) {
  ctx.save(); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function animationFrame(timestamp) {
  if (state.lastFrame && state.running) state.elapsed += Math.min((timestamp - state.lastFrame) / 1000, .05);
  state.lastFrame = timestamp;
  drawFrame();
  requestAnimationFrame(animationFrame);
}

function updatePlayButton() {
  document.getElementById('playIcon').textContent = state.running ? 'Ⅱ' : '▶';
  document.getElementById('playLabel').textContent = state.running ? 'Pause' : 'Play';
  document.getElementById('runStatus').textContent = state.running ? 'Simulation running' : 'Simulation paused';
}

function processQuestion(rawQuestion) {
  const text = rawQuestion.trim().toLowerCase();
  if (!text) {
    guideAnswer.textContent = 'Type a question or choose a model. For example: “How does changing the launch angle affect the range?”';
    questionInput.focus();
    return;
  }
  let topic = state.topic;
  let recognized = true;
  if (/chemical|chemistry|reaction|balance|atom|hydrogen|oxygen|molecule|stoichiometry|h2o|h2|o2|water/.test(text)) topic = 'chemistry';
  else if (/orbit|satellite|planet|moon|space/.test(text)) topic = 'orbit';
  else if (/wave|sound|frequency|wavelength|pitch|amplitude/.test(text)) topic = 'waves';
  else if (/circuit|voltage|current|resistor|resistance|electric|battery/.test(text)) topic = 'circuits';
  else if (/math|algebra|slope|intercept|graph|function|linear|equation|line|steep|flatter/.test(text)) topic = 'math';
  else if (/motion|projectile|launch|throw|angle|speed|height|range|force|gravity|ball/.test(text)) topic = 'projectile';
  else recognized = false;
  if (!recognized) {
    guideAnswer.textContent = 'I can route questions about motion, orbits, waves, circuits, math graphs, and balancing a water reaction. Try “How does slope change a line?” This built-in guide is a limited demo, not an open-ended AI tutor.';
    return;
  }

  if (state.topic !== topic) setTopic(topic);
  const model = topics[topic];
  let changed = false;
  const numberMatch = text.match(/(-?\d+(?:\.\d+)?)/);
  const number = numberMatch ? Number(numberMatch[1]) : null;
  const setValue = (key, requestedValue) => {
    const control = model.controls.find(item => item.key === key);
    if (!control) return false;
    let next = requestedValue === undefined ? number : requestedValue;
    if (next === null || !Number.isFinite(next)) return false;
    const suffix = numberMatch ? text.slice(numberMatch.index + numberMatch[0].length, numberMatch.index + numberMatch[0].length + 9) : '';
    if (key === 'speed' && /km\s*\/\s*h/.test(suffix)) next /= 3.6;
    if (key === 'altitude' && /\bm\b/.test(suffix)) next /= 1000;
    state.values[key] = Math.min(control.max, Math.max(control.min, next));
    const slider = document.getElementById('control-' + key);
    if (slider) slider.value = state.values[key];
    changed = true;
    return true;
  };
  let focusLabel = model.title;
  if (topic === 'projectile') {
    if (/angle|degree|steep|shallow/.test(text)) { focusLabel = 'launch angle'; if (number !== null) setValue('angle'); else changed = adjustValue('angle', /shallow|lower|decrease/.test(text) ? -12 : 12); }
    else if (/speed|faster|slower|quick/.test(text)) { focusLabel = 'launch speed'; if (number !== null) setValue('speed'); else changed = adjustValue('speed', /slower|lower|decrease/.test(text) ? -5 : 5); }
    else if (/gravity|moon/.test(text)) { focusLabel = 'gravity'; if (number !== null) setValue('gravity'); else if (/moon/.test(text)) setValue('gravity', 1.6); }
  } else if (topic === 'orbit') {
    if (/altitude|higher|lower|farther|closer/.test(text)) { focusLabel = 'orbit altitude'; if (number !== null) setValue('altitude'); else changed = adjustValue('altitude', /lower|closer|decrease/.test(text) ? -1800 : 1800); }
    else if (/mass|heavier|lighter/.test(text)) { focusLabel = 'planet mass'; if (number !== null) setValue('mass'); else changed = adjustValue('mass', /lighter|lower|decrease/.test(text) ? -.4 : .4); }
  } else if (topic === 'waves') {
    if (/frequency|pitch|higher|lower/.test(text)) { focusLabel = 'frequency'; if (number !== null) setValue('frequency'); else changed = adjustValue('frequency', /lower|decrease/.test(text) ? -.6 : .6); }
    else if (/amplitude|louder|quieter/.test(text)) { focusLabel = 'amplitude'; if (number !== null) setValue('amplitude'); else changed = adjustValue('amplitude', /quieter|lower|decrease/.test(text) ? -.2 : .2); }
    else if (/wavelength/.test(text)) { focusLabel = 'wavelength'; if (number !== null) setValue('wavelength'); else changed = adjustValue('wavelength', .6); }
  } else if (topic === 'circuits') {
    if (/voltage|battery/.test(text)) { focusLabel = 'battery voltage'; if (number !== null) setValue('voltage'); else changed = adjustValue('voltage', /lower|decrease/.test(text) ? -2 : 2); }
    else if (/resistance|resistor/.test(text)) { focusLabel = 'resistance'; if (number !== null) setValue('resistance'); else changed = adjustValue('resistance', /lower|decrease/.test(text) ? -1.5 : 1.5); }
  } else if (topic === 'math') {
    if (/slope|steeper|flatter/.test(text)) { focusLabel = 'slope'; if (number !== null) setValue('slope'); else if (/change|increase|raise|higher|more|decrease|lower|less|steeper|flatter/.test(text)) changed = adjustValue('slope', /flatter|lower|decrease|less/.test(text) ? -.5 : .5); }
    else if (/intercept/.test(text)) { focusLabel = 'y-intercept'; if (number !== null) setValue('intercept'); else if (/change|increase|raise|higher|more|decrease|lower|less|shift/.test(text)) changed = adjustValue('intercept', /lower|decrease|less|down/.test(text) ? -1 : 1); }
  } else if (topic === 'chemistry') {
    const asksToChange = /change|increase|raise|higher|more|decrease|lower|less|set|make/.test(text);
    if (/h2o|water|product/.test(text)) { focusLabel = 'water coefficient'; if (number !== null) setValue('coeffH2O'); else if (asksToChange) changed = adjustValue('coeffH2O', /lower|decrease|less/.test(text) ? -1 : 1); }
    else if (/o2|oxygen/.test(text)) { focusLabel = 'oxygen coefficient'; if (number !== null) setValue('coeffO2'); else if (asksToChange) changed = adjustValue('coeffO2', /lower|decrease|less/.test(text) ? -1 : 1); }
    else if (/h2|hydrogen/.test(text)) { focusLabel = 'hydrogen coefficient'; if (number !== null) setValue('coeffH2'); else if (asksToChange) changed = adjustValue('coeffH2', /lower|decrease|less/.test(text) ? -1 : 1); }
  }

  updateReadout();
  updateGuideFromModel();
  if (changed) {
    guideAnswer.textContent = 'I set the ' + focusLabel + ' from your question. ' + answerSummary();
  } else if (topic === 'projectile' && /angle|range/.test(text)) {
    guideAnswer.textContent = 'For a launch and landing at the same height, this ideal model gives maximum range at 45° when speed and gravity are fixed. Air resistance and uneven terrain can change that result.';
  } else if (topic === 'orbit') {
    guideAnswer.textContent = 'In a circular orbit, a higher orbit has a longer period and a lower orbital speed. Gravity provides the inward acceleration that continually bends the satellite’s path.';
  } else if (topic === 'waves') {
    guideAnswer.textContent = 'Wave speed equals frequency times wavelength. If a wave stays in the same medium, changing frequency also changes its wavelength so the speed stays set by the medium.';
  } else if (topic === 'circuits') {
    guideAnswer.textContent = 'For this resistor, Ohm’s law gives current = voltage ÷ resistance. Increasing voltage raises current; increasing resistance lowers it when voltage stays fixed.';
  } else if (topic === 'math') {
    guideAnswer.textContent = 'In y = mx + b, m is the slope and b is the y-intercept. A larger positive slope makes the line rise more quickly; changing b shifts the line up or down.';
  } else if (topic === 'chemistry') {
    guideAnswer.textContent = 'A balanced reaction has the same count of each element on both sides. For water formation, 2H₂ + O₂ → 2H₂O has 4 hydrogen atoms and 2 oxygen atoms on each side.';
  } else {
    guideAnswer.textContent = 'This model predicts a range of ' + calculate()[2][1] + ' under the displayed assumptions. Try changing one variable at a time and compare the readout.';
  }
  state.elapsed = 0;
  drawFrame();
}

function adjustValue(key, amount) {
  const control = topics[state.topic].controls.find(item => item.key === key);
  if (!control) return false;
  const next = Number(state.values[key]) + amount;
  state.values[key] = Math.min(control.max, Math.max(control.min, next));
  const slider = document.getElementById('control-' + key);
  if (slider) slider.value = state.values[key];
  return true;
}

function answerSummary() {
  const readout = calculate();
  if (state.topic === 'projectile') return 'The model now predicts a range of ' + readout[2][1] + ' and a flight time of ' + readout[0][1] + '.';
  if (state.topic === 'orbit') return 'The circular orbit estimate is ' + readout[0][1] + ' with a period of ' + readout[1][1] + '.';
  if (state.topic === 'waves') return 'The wave speed is ' + readout[0][1] + ' and the period is ' + readout[1][1] + '.';
  if (state.topic === 'circuits') return 'The circuit current is ' + readout[0][1] + ' and the resistor power is ' + readout[1][1] + '.';
  if (state.topic === 'math') return 'The line is ' + document.getElementById('equationText').textContent + '; its x-intercept is ' + readout[2][1] + '.';
  return 'The atom counts are ' + readout[0][1] + ' for hydrogen and ' + readout[1][1] + ' for oxygen. The equation is ' + readout[2][1].toLowerCase() + '.';
}

function checkPracticeAnswer() {
  const question = state.currentQuestion;
  const response = document.getElementById('examAnswer').value.trim();
  const feedback = document.getElementById('examFeedback');
  feedback.hidden = false;
  feedback.classList.remove('incorrect');
  if (!response) {
    feedback.classList.add('incorrect');
    feedback.textContent = 'Enter an answer first, then check it.';
    return;
  }
  let correct = false;
  let unitPresent = true;
  if (question.kind === 'coefficients') {
    const values = response.match(/\d+/g) || [];
    correct = values.length === question.answer.length && values.every((value, index) => Number(value) === question.answer[index]);
  } else {
    const normalized = response.replace(/,/g, '');
    const numberMatch = normalized.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i);
    if (numberMatch) {
      const entered = Number(numberMatch[0]);
      const tolerance = Math.max(.015, Math.abs(question.answer) * .015);
      correct = Math.abs(entered - question.answer) <= tolerance;
      if (question.unit) {
        const remainder = normalized.replace(numberMatch[0], '').toLowerCase();
        unitPresent = remainder.includes(question.unit.toLowerCase());
      }
    }
  }
  if (correct) {
    const earned = unitPresent ? question.marks : question.marks - question.unitMarks;
    if (!unitPresent) {
      feedback.textContent = 'Your value is right: ' + earned + '/' + question.marks + ' marks. Add the correct unit (' + question.unit + ') for the final mark.';
    } else {
      feedback.textContent = 'Correct: ' + earned + '/' + question.marks + ' marks. Good exam habit: show the method as well as the answer.';
    }
  } else {
    feedback.classList.add('incorrect');
    feedback.textContent = 'Not quite yet: 0/' + question.marks + ' marks. Try the hint, check your equation and substitution, then try again.';
  }
}

document.querySelectorAll('.model-link').forEach(button => button.addEventListener('click', () => {
  setTopic(button.dataset.topic, 'Model loaded: ' + topics[button.dataset.topic].title + '. Change a control to run a small experiment.');
}));
document.getElementById('randomModel').addEventListener('click', () => {
  const choices = Object.keys(topics).filter(topic => topic !== state.topic);
  const topic = choices[Math.floor(Math.random() * choices.length)];
  setTopic(topic, 'Surprise model: ' + topics[topic].title + '. Try the suggested experiment and watch the live readout.');
});
document.getElementById('askForm').addEventListener('submit', event => {
  event.preventDefault();
  askTutorQuestion(questionInput.value);
});
['classSelect', 'subjectSelect', 'chapterSelect', 'tutorMode'].forEach(id => {
  document.getElementById(id).addEventListener('change', () => {
    tutorRequest++;
    endTutorWait(true);
    tutorHistory.length = 0;
    if (id === 'classSelect' || id === 'subjectSelect') populateChapterOptions();
    document.getElementById('answerMode').textContent = 'READY';
    guideAnswer.textContent = 'Ready for a Class ' + document.getElementById('classSelect').value + ' ' +
      document.getElementById('subjectSelect').selectedOptions[0].textContent + ' question. Choose a chapter to focus the explanation.';
  });
});
document.getElementById('playButton').addEventListener('click', () => {
  state.running = !state.running;
  updatePlayButton();
});
document.getElementById('resetButton').addEventListener('click', () => {
  state.elapsed = 0;
  state.running = true;
  updatePlayButton();
  drawFrame();
});
document.getElementById('askSuggestion').addEventListener('click', () => {
  const subject = document.getElementById('subjectSelect').value;
  const suggestions = {
    math: 'Solve a quadratic equation by factorising, and show each step.',
    chemistry: 'How do I balance a chemical equation systematically?',
    physics: state.topic === 'orbit' ? 'Why does a satellite need gravity to remain in orbit?' :
      state.topic === 'waves' ? 'How are frequency, wavelength, and wave speed related?' :
        state.topic === 'circuits' ? 'How can I rearrange Ohm’s law to find current?' :
          'How do I calculate acceleration from a velocity-time graph?'
  };
  questionInput.value = suggestions[subject];
  askTutorQuestion(questionInput.value);
});
document.getElementById('checkAnswer').addEventListener('click', checkPracticeAnswer);
document.getElementById('examAnswer').addEventListener('keydown', event => {
  if (event.key === 'Enter') checkPracticeAnswer();
});
document.getElementById('hintButton').addEventListener('click', event => {
  const panel = document.getElementById('examHint');
  panel.hidden = !panel.hidden;
  event.currentTarget.textContent = panel.hidden ? 'Show a hint' : 'Hide hint';
});
document.getElementById('solutionButton').addEventListener('click', event => {
  const panel = document.getElementById('examSolution');
  panel.hidden = !panel.hidden;
  event.currentTarget.textContent = panel.hidden ? 'Show worked solution' : 'Hide solution';
});
document.getElementById('newQuestion').addEventListener('click', () => {
  state.practiceVariant += 1;
  state.questionNumber += 1;
  refreshPracticeQuestion();
});
window.addEventListener('resize', resizeCanvas);
if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
setTopic('projectile', 'Welcome! Change a control and watch how the results update. Ask a question above to jump to a related model.');
populateChapterOptions();
updateTutorStatus();
if (location.protocol !== 'file:') {
  setInterval(() => { if (!document.hidden) updateTutorStatus(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateTutorStatus(); });
}
resizeCanvas();
requestAnimationFrame(animationFrame);
