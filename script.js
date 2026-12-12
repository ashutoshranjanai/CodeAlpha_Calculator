// ===== DOM elements =====
const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const keysEl = document.querySelector('.keys');
const themeButtons = document.querySelectorAll('.theme-btn');

// ===== Settings =====
const MAX_DIGITS = 12;
const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '/' };
const OPERATORS = ['+', '-', '*', '/'];

// ===== Calculator state =====
const state = {
  current: '0',     // display pe bada dikhne wala number
  previous: null,   // pehla number (operator se pehle wala)
  operator: null,   // chalu operator: + - * /
  overwrite: false, // true ho to agla digit current ko replace karega
  expression: ''    // upar wali chhoti line, e.g. "12 × 5000"
};

// ===== Helper functions =====
function formatNumber(value) {
  if (value === 'Error') return value;
  const isNegative = value.startsWith('-');
  const [intPart, decPart] = (isNegative ? value.slice(1) : value).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); // 60000 -> 60 000
  return (isNegative ? '-' : '') + grouped + (decPart !== undefined ? '.' + decPart : '');
}

function toResultString(num) {
  if (!Number.isFinite(num)) return 'Error';
  const str = String(parseFloat(num.toPrecision(12)));
  return str.includes('e') ? 'Error' : str;
}

function calculate(a, b, op) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  switch (op) {
    case '+': return toResultString(x + y);
    case '-': return toResultString(x - y);
    case '*': return toResultString(x * y);
    case '/': return y === 0 ? 'Error' : toResultString(x / y);
    default:  return b;
  }
}

// ===== Actions =====
function clearAll() {
  state.current = '0';
  state.previous = null;
  state.operator = null;
  state.overwrite = false;
  state.expression = '';
}

function inputDigit(digit) {
  if (state.overwrite) {
    state.current = digit;
    state.overwrite = false;
  } else if (state.current === '0') {
    state.current = digit;
  } else if (state.current.replace(/[-.]/g, '').length < MAX_DIGITS) {
    state.current += digit;
  }
  if (state.operator === null) state.expression = '';
}

function inputDecimal() {
  if (state.overwrite) {
    state.current = '0.';
    state.overwrite = false;
  } else if (!state.current.includes('.')) {
    state.current += '.';
  }
  if (state.operator === null) state.expression = '';
}

function toggleSign() {
  if (state.current === '0') return;
  state.current = state.current.startsWith('-')
    ? state.current.slice(1)
    : '-' + state.current;
}

function backspace() {
  if (state.overwrite) return;
  state.current = state.current.length > 1 ? state.current.slice(0, -1) : '0';
  if (state.current === '-') state.current = '0';
}

function setOperator(op) {
  // Chaining: pehle se operator chal raha hai aur naya number diya hai, to pehle hisaab karo
  if (state.operator !== null && !state.overwrite) {
    state.current = calculate(state.previous, state.current, state.operator);
    if (state.current === 'Error') {
      clearAll();
      state.current = 'Error';
      return;
    }
  }
  state.previous = state.current;
  state.operator = op;
  state.overwrite = true;
  state.expression = `${formatNumber(state.previous)} ${SYMBOLS[op]}`;
}

function equals() {
  if (state.operator === null) return;
  const left = state.previous;
  const right = state.current;
  state.expression = `${formatNumber(left)} ${SYMBOLS[state.operator]} ${formatNumber(right)}`;
  state.current = calculate(left, right, state.operator);
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
}

function handleKey(key) {
  // Error ke baad koi bhi key (AC chhodkar) dabane par calculator reset ho jaye
  if (state.current === 'Error' && key !== 'Clear') clearAll();

  if (/^\d$/.test(key))           inputDigit(key);
  else if (key === '.')           inputDecimal();
  else if (OPERATORS.includes(key)) setOperator(key);
  else if (key === '=')           equals();
  else if (key === 'sign')        toggleSign();
  else if (key === 'Backspace')   backspace();
  else if (key === 'Clear')       clearAll();

  render();
}

// ===== Render =====
function render() {
  const shown = formatNumber(state.current);
  expressionEl.textContent = state.expression;
  resultEl.textContent = shown;
  resultEl.classList.toggle('error', state.current === 'Error');
  resultEl.classList.toggle('long', shown.length > 9 && shown.length <= 13);
  resultEl.classList.toggle('xlong', shown.length > 13);
}

// ===== Button clicks =====
keysEl.addEventListener('click', (event) => {
  const btn = event.target.closest('button');
  if (!btn) return;
  handleKey(btn.dataset.key);
});

// ===== Keyboard support =====
const KEY_ALIASES = {
  Enter: '=',
  Escape: 'Clear',
  Delete: 'Clear',
  c: 'Clear',
  C: 'Clear',
  x: '*',
  X: '*',
  ',': '.'
};
const ALLOWED_KEYS = ['+', '-', '*', '/', '.', '=', 'Backspace', 'Clear'];

function flash(key) {
  const btn = keysEl.querySelector(`[data-key="${key}"]`);
  if (!btn) return;
  btn.classList.add('pressed');
  setTimeout(() => btn.classList.remove('pressed'), 120);
}

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = KEY_ALIASES[event.key] || event.key;
  const isDigit = /^\d$/.test(key);
  if (!isDigit && !ALLOWED_KEYS.includes(key)) return;

  event.preventDefault();
  handleKey(key);
  flash(key);
});

// ===== Theme toggle (Black / White) =====
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeButtons.forEach((btn) => {
    const isActive = btn.dataset.themeValue === theme;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive);
  });
  localStorage.setItem('calc-theme', theme);
}

themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.themeValue));
});

// Pichli baar ki theme yaad rakhna
applyTheme(localStorage.getItem('calc-theme') || 'light');
render();