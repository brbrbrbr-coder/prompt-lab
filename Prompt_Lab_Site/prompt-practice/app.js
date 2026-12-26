// ===== Tabs =====
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'admin' && sessionStorage.getItem('adminOk') === '1') {
      document.getElementById('adminLogin').hidden = true;
      document.getElementById('adminDash').hidden = false;
      renderAdmin();
    }
  });
});

// ===== Builder =====
const fields = ['role', 'task', 'context', 'format', 'tone', 'constraints'];
function buildPrompt() {
  const v = Object.fromEntries(fields.map(id => [id, document.getElementById(id).value.trim()]));
  const parts = [];
  if (v.role) parts.push(`Ты — ${v.role}.`);
  if (v.task) parts.push(`Задача: ${v.task}.`);
  if (v.context) parts.push(`Контекст: ${v.context}.`);
  if (v.format) parts.push(`Формат ответа: ${v.format}.`);
  if (v.tone) parts.push(`Тон: ${v.tone}.`);
  if (v.constraints) parts.push(`Ограничения: ${v.constraints}.`);
  document.getElementById('promptResult').textContent = parts.length ? parts.join('\n') : 'Заполните поля выше...';
}
fields.forEach(id => document.getElementById(id).addEventListener('input', buildPrompt));
document.getElementById('copyBtn').addEventListener('click', async () => {
  const text = document.getElementById('promptResult').textContent;
  if (!text || text === 'Заполните поля выше...') return;
  await navigator.clipboard.writeText(text);
  const btn = document.getElementById('copyBtn');
  btn.textContent = 'Скопировано!';
  setTimeout(() => btn.textContent = 'Копировать', 1400);
});

// ===== Practice =====
const exercises = [
  {
    original: '«Расскажи про Python»',
    checks: [
      { key: 'новичок|ученик|разработчик|студент|класс|аудитор', label: 'Указана аудитория или уровень' },
      { key: 'синтаксис|библиотек|приложен|основ|функц|тем', label: 'Указан конкретный аспект' },
      { key: 'слов|объём|пункт|кратк|список|структур', label: 'Задан формат или объём' },
    ]
  },
  {
    original: '«Напиши код»',
    checks: [
      { key: 'python|javascript|java|html|css|sql', label: 'Указан язык' },
      { key: 'функц|программ|скрипт|задач|алгоритм', label: 'Описана задача' },
      { key: 'пример|ошибк|вход|выход|тест|docstring', label: 'Есть требования к результату' },
    ]
  },
  {
    original: '«Сделай презентацию»',
    checks: [
      { key: 'тем|про |о ', label: 'Указана тема' },
      { key: 'слайд|структур', label: 'Указаны слайды или структура' },
      { key: 'аудитор|класс|ученик|студент|для ', label: 'Указана аудитория' },
    ]
  }
];
let currentEx = 0;
function loadExercise() {
  const ex = exercises[currentEx];
  document.getElementById('exNum').textContent = currentEx + 1;
  document.getElementById('exTotal').textContent = exercises.length;
  document.getElementById('originalPrompt').textContent = ex.original;
  document.getElementById('userPrompt').value = '';
  document.getElementById('feedback').hidden = true;
  document.getElementById('nextBtn').hidden = true;
}
document.getElementById('checkBtn').addEventListener('click', () => {
  const text = document.getElementById('userPrompt').value.trim().toLowerCase();
  const ex = exercises[currentEx];
  const fb = document.getElementById('feedback');
  if (text.length < 20) {
    fb.hidden = false;
    fb.innerHTML = '<h4>Слишком короткий ответ</h4><p>Добавьте больше деталей по формуле промпта.</p>';
    return;
  }
  let score = 0;
  let html = '<h4>Проверка</h4><ul>';
  ex.checks.forEach(c => {
    const ok = new RegExp(c.key, 'i').test(text);
    if (ok) score++;
    html += `<li class="${ok ? 'ok' : 'miss'}">${ok ? '✓' : '✗'} ${c.label}</li>`;
  });
  const detailed = text.length > 60;
  if (detailed) score++;
  html += `<li class="${detailed ? 'ok' : 'miss'}">${detailed ? '✓' : '✗'} Промпт достаточно детальный</li></ul>`;
  html += `<p style="margin-top:.7rem;font-weight:700">Оценка: ${score} из ${ex.checks.length + 1}</p>`;
  fb.hidden = false;
  fb.innerHTML = html;
  document.getElementById('nextBtn').hidden = false;
});
document.getElementById('nextBtn').addEventListener('click', () => {
  currentEx = (currentEx + 1) % exercises.length;
  loadExercise();
});
loadExercise();

// ===== Test =====
const questions = [
  {
    q: 'Что важнее всего для качественного ответа ИИ?',
    options: ['Мощность компьютера', 'Чёткость и конкретность запроса', 'Длина пароля аккаунта', 'Количество вкладок в браузере'],
    answer: 1
  },
  {
    q: 'Какой элемент формулы отвечает на вопрос «для кого и зачем?»',
    options: ['Роль', 'Формат', 'Контекст', 'Пример'],
    answer: 2
  },
  {
    q: 'Какой запрос лучше?',
    options: ['«Напиши текст»', '«Напиши пост до 150 слов для Instagram о пользе чтения для учеников 8 класса»', '«Сделай что-нибудь интересное»', '«ИИ, помоги»'],
    answer: 1
  },
  {
    q: 'Зачем указывать формат ответа?',
    options: ['Чтобы ИИ работал быстрее', 'Чтобы управлять структурой результата (список, таблица, объём)', 'Это не нужно', 'Только для программ'],
    answer: 1
  },
  {
    q: 'Что такое Role Prompting?',
    options: ['Смена темы разговора', 'Задание роли ИИ (учитель, редактор, программист)', 'Отключение цензуры', 'Удаление истории чата'],
    answer: 1
  },
  {
    q: 'Chain of Thought — это...',
    options: ['Просьба рассуждать пошагово', 'Генерация картинок', 'Перевод текста', 'Сжатие файла'],
    answer: 0
  },
  {
    q: 'Почему «Garbage in → Garbage out» относится к промптам?',
    options: ['Плохой запрос даёт плохой ответ', 'ИИ всегда ошибается', 'Нужен только английский язык', 'Чем короче запрос, тем лучше'],
    answer: 0
  },
  {
    q: 'Что стоит сделать, если первый ответ ИИ не идеален?',
    options: ['Сразу сдаться', 'Уточнить и улучшить запрос (итерация)', 'Никогда больше не пользоваться ИИ', 'Писать только одно слово'],
    answer: 1
  },
  {
    q: 'Какой элемент чаще всего отсутствует в плохих запросах?',
    options: ['Эмодзи', 'Конкретика: аудитория, цель, формат, ограничения', 'Восклицательные знаки', 'Имя модели'],
    answer: 1
  },
  {
    q: 'Зачем давать пример желаемого ответа?',
    options: ['Чтобы занять место', 'Чтобы ИИ лучше понял нужный паттерн и стиль', 'Это запрещено', 'Только для кода'],
    answer: 1
  }
];

let qIndex = 0;
let selected = null;
let answers = [];
let respondent = '';

function showTestIntro() {
  document.getElementById('testIntro').hidden = false;
  document.getElementById('testQuiz').hidden = true;
  document.getElementById('testResult').hidden = true;
}
function startTest() {
  respondent = document.getElementById('respondentName').value.trim() || 'Аноним';
  qIndex = 0; selected = null; answers = [];
  document.getElementById('testIntro').hidden = true;
  document.getElementById('testQuiz').hidden = false;
  document.getElementById('testResult').hidden = true;
  renderQuestion();
}
function renderQuestion() {
  const item = questions[qIndex];
  document.getElementById('qCounter').textContent = `Вопрос ${qIndex + 1} из ${questions.length}`;
  document.getElementById('qText').textContent = item.q;
  document.getElementById('progressBar').style.width = `${(qIndex / questions.length) * 100}%`;
  const box = document.getElementById('qOptions');
  box.innerHTML = '';
  selected = null;
  document.getElementById('nextQBtn').disabled = true;
  item.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'option';
    b.textContent = opt;
    b.onclick = () => {
      selected = i;
      [...box.children].forEach(c => c.classList.remove('selected'));
      b.classList.add('selected');
      document.getElementById('nextQBtn').disabled = false;
    };
    box.appendChild(b);
  });
}
function finishTest() {
  let score = 0;
  const detail = answers.map((a, i) => {
    const ok = a === questions[i].answer;
    if (ok) score++;
    return {
      q: questions[i].q,
      chosen: questions[i].options[a],
      correct: questions[i].options[questions[i].answer],
      ok
    };
  });
  const percent = Math.round((score / questions.length) * 100);
  const record = {
    name: respondent,
    score,
    total: questions.length,
    percent,
    detail,
    date: new Date().toLocaleString('ru-RU')
  };
  const all = JSON.parse(localStorage.getItem('promptLabResults') || '[]');
  all.push(record);
  localStorage.setItem('promptLabResults', JSON.stringify(all));

  document.getElementById('testQuiz').hidden = true;
  document.getElementById('testResult').hidden = false;
  document.getElementById('scoreText').textContent = `${score} из ${questions.length} (${percent}%)`;
  document.getElementById('scoreHint').textContent =
    percent >= 80 ? 'Отличный результат! Вы хорошо понимаете принципы сильного промпта.' :
    percent >= 50 ? 'Неплохо. Повторите формулу и примеры, затем пройдите тест ещё раз.' :
    'Стоит вернуться к разделу «Обучение» и формуле промпта.';
  document.getElementById('progressBar').style.width = '100%';
}
document.getElementById('startTestBtn').addEventListener('click', startTest);
document.getElementById('nextQBtn').addEventListener('click', () => {
  answers.push(selected);
  qIndex++;
  if (qIndex >= questions.length) finishTest();
  else renderQuestion();
});
document.getElementById('retryTestBtn').addEventListener('click', showTestIntro);

// ===== Admin =====
const ADMIN_PASSWORD = 'prompt2026';
document.getElementById('adminLoginBtn').addEventListener('click', () => {
  const pass = document.getElementById('adminPass').value;
  if (pass === ADMIN_PASSWORD) {
    sessionStorage.setItem('adminOk', '1');
    document.getElementById('adminLogin').hidden = true;
    document.getElementById('adminDash').hidden = false;
    renderAdmin();
  } else {
    alert('Неверный пароль');
  }
});
function renderAdmin() {
  const all = JSON.parse(localStorage.getItem('promptLabResults') || '[]');
  document.getElementById('statTotal').textContent = all.length;
  if (!all.length) {
    document.getElementById('statAvg').textContent = '0%';
    document.getElementById('statBest').textContent = '0%';
  } else {
    const avg = Math.round(all.reduce((s, r) => s + r.percent, 0) / all.length);
    const best = Math.max(...all.map(r => r.percent));
    document.getElementById('statAvg').textContent = avg + '%';
    document.getElementById('statBest').textContent = best + '%';
  }
  const body = document.getElementById('resultsBody');
  body.innerHTML = '';
  if (!all.length) {
    body.innerHTML = '<tr><td colspan="4">Пока нет результатов</td></tr>';
    return;
  }
  [...all].reverse().forEach(r => {
    const tr = document.createElement('tr');
    const details = r.detail.map(d =>
      `<div style="margin-bottom:.45rem"><b>${d.ok ? '✓' : '✗'}</b> ${d.q}<br><span style="color:#93a0bf">Ответ: ${d.chosen}</span>${d.ok ? '' : `<br><span style="color:#86efac">Верно: ${d.correct}</span>`}</div>`
    ).join('');
    tr.innerHTML = `
      <td>${r.name}</td>
      <td><b>${r.percent}%</b><br><span style="color:#93a0bf">${r.score}/${r.total}</span></td>
      <td>${r.date}</td>
      <td><details><summary>Показать диалог ответов</summary>${details}</details></td>`;
    body.appendChild(tr);
  });
}
document.getElementById('refreshAdmin').addEventListener('click', renderAdmin);
document.getElementById('clearResults').addEventListener('click', () => {
  if (confirm('Удалить все сохранённые результаты?')) {
    localStorage.removeItem('promptLabResults');
    renderAdmin();
  }
});
