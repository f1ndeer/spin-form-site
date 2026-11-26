const PHOTOS = ['assets/photo1.jpg', 'assets/photo2.png'];

// Элементы вращения
const spinImgLeft = document.getElementById('spin-img-left');
const spinImgRight = document.getElementById('spin-img-right');
const miniGridLeft = document.getElementById('mini-grid-left');
const miniGridRight = document.getElementById('mini-grid-right');
const leftSpinnerBox = document.getElementById('left-spinner-box');
const rightSpinnerBox = document.getElementById('right-spinner-box');

// Индикаторы скорости
const speedLeftEl = document.getElementById('speed-left');
const speedRightEl = document.getElementById('speed-right');
const topSpeedValEl = document.getElementById('top-speed-val');
const topRpmValEl = document.getElementById('top-rpm-val');
const submitCounterBadge = document.getElementById('submit-counter-badge');

// Кнопки и форма
const toggleGridBtn = document.getElementById('toggle-grid-btn');
const boostNowBtn = document.getElementById('boost-now-btn');
const resetSpeedBtn = document.getElementById('reset-speed-btn');
const printBtn = document.getElementById('print-btn');
const form = document.getElementById('candidate-form');
const sarcasmRange = document.getElementById('sarcasm');
const sarcasmVal = document.getElementById('sarcasm-val');
const applyDateInput = document.getElementById('apply_date');
const stampBox = document.getElementById('stamp-box');
const submissionsPanel = document.getElementById('submissions-panel');
const submissionsList = document.getElementById('submissions-list');

// Ставим сегодняшнюю дату по умолчанию
applyDateInput.valueAsDate = new Date();

// Ползунок сарказма
sarcasmRange.addEventListener('input', () => {
  sarcasmVal.textContent = sarcasmRange.value;
});

// Создаём мини-плитки 6x6 на случай переключения режима «Мозаика 6×6»
const miniTiles = [];
function initMiniGrid(container, defaultPhotoIndex) {
  for (let i = 0; i < 36; i++) {
    const img = document.createElement('img');
    img.src = PHOTOS[(i + defaultPhotoIndex) % 2];
    img.alt = '';
    container.appendChild(img);
    miniTiles.push(img);
  }
}
initMiniGrid(miniGridLeft, 0);
initMiniGrid(miniGridRight, 1);

let isGridMode = false;
toggleGridBtn.addEventListener('click', () => {
  isGridMode = !isGridMode;
  spinImgLeft.style.display = isGridMode ? 'none' : 'block';
  spinImgRight.style.display = isGridMode ? 'none' : 'block';
  miniGridLeft.classList.toggle('active', isGridMode);
  miniGridRight.classList.toggle('active', isGridMode);
  toggleGridBtn.textContent = isGridMode ? 'Режим: Сетка 6×6' : 'Режим: Фото 6×6';
});

// Параметры скорости вращения
const BASE_DEG_PER_SEC = 72; // 12 об/мин на старте
let speedMultiplier = 1.0;
let submitCount = 0;
let currentAngle = 0;
let lastTime = performance.now();

function updateSpeedUI() {
  const formatted = `${speedMultiplier.toFixed(1)}x`;
  const rpm = Math.round((BASE_DEG_PER_SEC * speedMultiplier / 360) * 60);

  speedLeftEl.textContent = formatted;
  speedRightEl.textContent = formatted;
  topSpeedValEl.textContent = formatted;
  topRpmValEl.textContent = rpm;
  submitCounterBadge.textContent = `Отправок: ${submitCount}`;
}

// Ускорение с каждым разом всё сильнее
function boostSpeed(baseStep = 0.85) {
  const progressiveBonus = 1 + submitCount * 0.25;
  speedMultiplier = +(speedMultiplier + baseStep * progressiveBonus).toFixed(2);
  updateSpeedUI();
}

// При заполнении любого поля анкеты фотография слегка ускоряется
form.querySelectorAll('input, textarea').forEach((field) => {
  field.addEventListener('input', () => {
    speedMultiplier = +(speedMultiplier + 0.03).toFixed(2);
    updateSpeedUI();
  });
});

// Клик по боковым фото или кнопке «Ускорить»
leftSpinnerBox.addEventListener('click', () => boostSpeed(0.7));
rightSpinnerBox.addEventListener('click', () => boostSpeed(0.7));
boostNowBtn.addEventListener('click', () => boostSpeed(1.0));

// Сброс скорости
resetSpeedBtn.addEventListener('click', () => {
  speedMultiplier = 1.0;
  updateSpeedUI();
});

// Печать анкеты
printBtn.addEventListener('click', () => {
  window.print();
});

// Отправка анкеты
form.addEventListener('submit', (e) => {
  e.preventDefault();
  submitCount++;

  // Каждая отправка анкеты ощутимо разгоняет фотографии!
  boostSpeed(1.2);

  // Анимация штампа
  stampBox.classList.add('stamped');
  setTimeout(() => stampBox.classList.remove('stamped'), 600);

  // Собираем данные для карточки отправленной анкеты
  const fio = document.getElementById('fio').value.trim() || 'Неизвестный боец';
  const callsign = document.getElementById('callsign').value.trim() || 'Без позывного';
  const spec = document.getElementById('specialization').value.trim() || 'Универсальный солдат чата';
  const verdict = form.querySelector('input[name="verdict"]:checked')?.value || 'Принят(а)';

  submissionsPanel.hidden = false;

  const item = document.createElement('div');
  item.className = 'submission-card';
  item.innerHTML = `
    <div class="submission-info">
      <strong>#${submitCount} — ${escapeHtml(fio)} («${escapeHtml(callsign)}»)</strong>
      <p>Специализация: ${escapeHtml(spec)} • Вердикт: ${escapeHtml(verdict)}</p>
    </div>
    <div class="submission-speed-tag">
      Скорость фото: ${speedMultiplier.toFixed(1)}x
    </div>
  `;
  submissionsList.prepend(item);
});

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

// Плавный цикл вращения
function animate(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  currentAngle = (currentAngle + BASE_DEG_PER_SEC * speedMultiplier * dt) % 360000;

  if (!isGridMode) {
    spinImgLeft.style.transform = `rotate(${currentAngle.toFixed(2)}deg)`;
    spinImgRight.style.transform = `rotate(${(-currentAngle).toFixed(2)}deg)`;
  } else {
    for (let i = 0; i < miniTiles.length; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      miniTiles[i].style.transform = `rotate(${(currentAngle * dir).toFixed(2)}deg)`;
    }
  }

  requestAnimationFrame(animate);
}

updateSpeedUI();
requestAnimationFrame(animate);
