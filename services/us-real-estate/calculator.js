const calculator = document.querySelector('#pilot-calculator');
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const fields = ['setup', 'management', 'tools', 'meetings', 'rate', 'profit'];

function renderScenario() {
  const inputs = fields.map(name => calculator.elements.namedItem(name));
  const valid = inputs.every(input => input.validity.valid);
  document.querySelector('#calc-error').hidden = valid;

  const [setup, management, tools, meetings, rate, profit] = inputs.map(input => input.valueAsNumber);
  const cost = setup + management + tools;
  const profitPerMeeting = rate / 100 * profit;
  const results = {
    cost: currency.format(cost),
    meeting: meetings > 0 ? currency.format(cost / meetings) : '—',
    deals: number.format(meetings * rate / 100),
    net: currency.format(meetings * profitPerMeeting - cost),
    break: cost === 0 ? '0' : profitPerMeeting > 0 ? number.format(Math.ceil(cost / profitPerMeeting)) : '—',
  };

  for (const [name, result] of Object.entries(results)) {
    document.querySelector('#calc-' + name).textContent = valid ? result : '—';
  }
}

calculator.addEventListener('input', renderScenario);
calculator.addEventListener('reset', event => {
  event.preventDefault();
  for (const name of fields) {
    const input = calculator.elements.namedItem(name);
    input.value = input.defaultValue;
  }
  renderScenario();
});
calculator.addEventListener('submit', event => event.preventDefault());
renderScenario();
