const keys = document.querySelector('#keys');
const message = document.querySelector('#message');
const mode = document.querySelector('select');
const reset = document.querySelector('#reset');
const accuracy = document.querySelector('#accuracy');
let attempts, hits, finished;

for (const row of ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']) {
  const line = document.createElement('div');
  for (const letter of row) {
    const key = document.createElement('button');
    key.textContent = letter;
    key.onclick = () => press(letter);
    line.append(key);
  }
  keys.append(line);
}

function hint(letters) {
  for (const key of keys.querySelectorAll('button')) {
    key.classList.toggle('hint', letters.includes(key.textContent));
  }
}

function press(letter) {
  if (finished) return;
  attempts++;
  if (play(letter)) hits++;
  accuracy.textContent = Math.round(100 * hits / attempts) + '% correct';
  if (finished) {
    hint('');
    reset.textContent = 'Again';
  }
}

document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || !/^[a-z]$/i.test(event.key)) return;
  event.preventDefault();
  if (!event.repeat) press(event.key.toUpperCase());
});

function restart() {
  attempts = hits = 0;
  finished = false;
  accuracy.textContent = '– correct';
  reset.textContent = 'Restart';
  start();
}
reset.onclick = restart;
for (const select of document.querySelectorAll('.stats select')) {
  select.onchange = () => {
    select.blur();
    restart();
  };
}
restart();
