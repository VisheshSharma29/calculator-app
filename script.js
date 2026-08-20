const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const pad = document.querySelector('.calc__pad');

let expression = '';   // what's shown on the small top line, e.g. "12 + 4"
let current = '0';     // the number currently being typed / the live result

const OP_MAP = { '+': '+', '−': '-', '×': '*', '÷': '/' };

function updateScreen() {
  expressionEl.textContent = expression || '\u00A0';
  resultEl.textContent = current;
}

function toEvalString(expr) {
  // Replace display operators with real JS operators for evaluation
  return expr.replace(/[+−×÷]/g, (m) => OP_MAP[m]);
}

function isSafeExpression(expr) {
  // Only allow digits, dot, spaces, and the four operators
  return /^[0-9+\-*/. ]*$/.test(expr);
}

function inputNumber(num) {
  if (current === '0' || current === 'Error') {
    current = num;
  } else {
    current += num;
  }
  updateScreen();
}

function inputDecimal() {
  if (current === 'Error') current = '0';
  if (!current.includes('.')) {
    current += '.';
  }
  updateScreen();
}

function inputOperator(op) {
  if (current === 'Error') return;
  if (expression && /[+−×÷]\s*$/.test(expression) === false && current !== '') {
    expression += ` ${current} ${op} `;
  } else if (!expression) {
    expression = `${current} ${op} `;
  } else {
    // Replace trailing operator if user taps another operator in a row
    expression = expression.replace(/[+−×÷]\s*$/, `${op} `);
  }
  current = '0';
  updateScreen();
}

function calculate() {
  if (current === 'Error') return;
  const fullExpr = `${expression}${current}`;
  const cleanExpr = fullExpr.trim();

  if (!isSafeExpression(toEvalString(cleanExpr)) || cleanExpr === '') {
    return;
  }

  try {
    // eslint-disable-next-line no-new-func
    const evalResult = Function(`"use strict"; return (${toEvalString(cleanExpr)})`)();
    if (!isFinite(evalResult)) {
      current = 'Error';
      expression = '';
    } else {
      current = String(Math.round(evalResult * 1e10) / 1e10);
      expression = '';
    }
  } catch (err) {
    current = 'Error';
    expression = '';
  }
  updateScreen();
}

function clearAll() {
  expression = '';
  current = '0';
  updateScreen();
}

function backspace() {
  if (current === 'Error') {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : '0';
  updateScreen();
}

function percent() {
  if (current === 'Error') return;
  const num = parseFloat(current);
  if (!isNaN(num)) {
    current = String(num / 100);
    updateScreen();
  }
}

// Click handling (event delegation)
pad.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.num !== undefined) {
    inputNumber(btn.dataset.num);
  } else if (btn.dataset.op !== undefined) {
    inputOperator(btn.dataset.op);
  } else if (btn.dataset.action === 'clear') {
    clearAll();
  } else if (btn.dataset.action === 'backspace') {
    backspace();
  } else if (btn.dataset.action === 'decimal') {
    inputDecimal();
  } else if (btn.dataset.action === 'equals') {
    calculate();
  } else if (btn.dataset.action === 'percent') {
    percent();
  }
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    inputNumber(e.key);
  } else if (e.key === '.') {
    inputDecimal();
  } else if (e.key === '+') {
    inputOperator('+');
  } else if (e.key === '-') {
    inputOperator('−');
  } else if (e.key === '*') {
    inputOperator('×');
  } else if (e.key === '/') {
    e.preventDefault();
    inputOperator('÷');
  } else if (e.key === 'Enter' || e.key === '=') {
    calculate();
  } else if (e.key === 'Backspace') {
    backspace();
  } else if (e.key === 'Escape') {
    clearAll();
  } else if (e.key === '%') {
    percent();
  }
});

updateScreen();
