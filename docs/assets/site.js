// Question panel: one answer at a time
const questions = [...document.querySelectorAll('.qs button')];
questions.forEach((q) => q.addEventListener('click', () => {
  questions.forEach((other) => {
    const on = other === q;
    other.setAttribute('aria-pressed', on);
    document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
  });
}));

// Chart bars: hover, focus or tap shows the value in the line below the chart
document.querySelectorAll('.ans').forEach((answer) => {
  const line = answer.querySelector('.read');
  answer.querySelectorAll('[data-say]').forEach((bar) => {
    const show = () => {
      line.textContent = bar.dataset.say;
      answer.querySelectorAll('.on').forEach((b) => b.classList.remove('on'));
      bar.classList.add('on');
    };
    ['mouseenter', 'focus', 'click'].forEach((type) => bar.addEventListener(type, show));
  });
});

// Two views of the same chart: the first look, and what the data shows
document.querySelectorAll('.seg').forEach((seg) => {
  const answer = seg.closest('.ans');
  const views = [...seg.querySelectorAll('button')];
  views.forEach((view) => view.addEventListener('click', () => {
    views.forEach((other) => other.setAttribute('aria-pressed', other === view));
    answer.querySelector('.plot').classList.toggle('all', view.dataset.view === 'all');
    answer.querySelector('.read').textContent = view.dataset.text;
  }));
});

// Mobile menu closes after a choice, on Escape and on a tap outside
const menu = document.querySelector('.menu');
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
menu.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
});

// Contact form: without JavaScript it still posts to Formspree as a regular form
const form = document.getElementById('lead');
const status = form.querySelector('.status');
form.noValidate = true;

function check(field) {
  const bad = !field.validity.valid || (field.required && !field.value.trim());
  let note = document.getElementById(field.id + '-err');
  if (bad && !note) {
    note = document.createElement('p');
    note.id = field.id + '-err';
    note.className = 'err';
    note.textContent = field.dataset.msg;
    field.after(note);
    field.setAttribute('aria-describedby', note.id);
  }
  if (!bad && note) { note.remove(); field.removeAttribute('aria-describedby'); }
  field.setAttribute('aria-invalid', bad);
  return !bad;
}

const required = [...form.querySelectorAll('[required]')];
required.forEach((field) => field.addEventListener('input', () => {
  if (field.getAttribute('aria-invalid') === 'true') check(field);
}));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const bad = required.filter((field) => !check(field));
  if (bad.length) { bad[0].focus(); return; }
  const button = form.querySelector('button');
  button.disabled = true;
  button.textContent = 'שולח...';
  status.hidden = true;
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    form.hidden = true;
    const done = document.querySelector('.done');
    done.hidden = false;
    done.focus();
  } catch {
    status.textContent = 'השליחה לא הצליחה, והפרטים נשארו בטופס. אפשר לנסות שוב, או לכתוב לי ב-LinkedIn.';
    status.hidden = false;
    button.disabled = false;
    button.textContent = 'שליחת פרטים';
  }
});
