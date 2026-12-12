const PAGES = { all: ['index', 'All tasks'], active: ['active', 'Active'], done: ['done', 'Done'], stats: ['stats', 'Stats'], settings: ['settings', 'Settings'] };

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { alert('Could not save. Browser storage is full or blocked.'); }
}

// Data is read from storage once, then kept in memory.
let todos = read('todos', []);
const slow = read('slow', false);
let page = document.body.dataset.page;

// Demo only: freezes the browser for 2.5s to copy the "old slow app".
if (slow) { const end = performance.now() + 2500; while (performance.now() < end); }

const view = document.getElementById('view');
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};
// Update the screen first, save just after.
function change() { render(); setTimeout(() => write('todos', todos)); }

function row(todo) {
  const box = el('input', { type: 'checkbox', checked: todo.done, ariaLabel: 'Done',
    onchange: () => { todo.done = box.checked; change(); } });
  const del = el('button', { textContent: 'Delete',
    onclick: () => { todos = todos.filter(t => t !== todo); change(); } });
  return el('li', { className: todo.done ? 'done' : '' }, box, el('span', { textContent: todo.text }), del);
}

function list(items) {
  if (!items.length) return el('p', { textContent: 'No tasks here. Add one on the All page.' });
  const ul = el('ul');
  let shown = 0;
  const more = el('button', { textContent: 'Show more', onclick: () => next() });
  // Draw 50 at a time so a long list never blocks the screen.
  function next() {
    ul.append(...items.slice(shown, shown += 50).map(row));
    more.hidden = shown >= items.length;
  }
  next();
  return el('div', {}, ul, more);
}

function render() {
  const done = todos.filter(t => t.done).length;
  if (page === 'all') {
    const input = el('input', { type: 'text', placeholder: 'New task', ariaLabel: 'New task' });
    const form = el('form', { onsubmit: e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      todos.unshift({ text, done: false });
      change();
      view.querySelector('input[type=text]').focus();
    } }, input, el('button', { textContent: 'Add' }));
    view.replaceChildren(form, list(todos));
  } else if (page === 'active' || page === 'done') {
    view.replaceChildren(list(todos.filter(t => t.done === (page === 'done'))));
  } else if (page === 'stats') {
    view.replaceChildren(...[['Total', todos.length], ['Active', todos.length - done], ['Done', done]]
      .map(([k, v]) => el('p', { textContent: `${k}: ${v}` })));
  } else {
    view.replaceChildren(
      el('p', { textContent: `Slow demo mode is ${slow ? 'ON' : 'OFF'}.` }),
      el('button', { textContent: slow ? 'Turn slow mode off' : 'Turn slow mode on',
        onclick: () => { write('slow', !slow); location.reload(); } }),
      el('p', {}, el('button', { textContent: 'Add 1,000 test tasks', onclick: () => {
        for (let i = 1; i <= 1000; i++) todos.push({ text: `Test task ${i}`, done: i % 3 === 0 });
        change();
      } })));
  }
}

function show(name) {
  page = name;
  const title = PAGES[name][1];
  document.title = `${title} | Todo`;
  document.getElementById('title').textContent = title;
  document.querySelectorAll('nav a').forEach(a =>
    a.dataset.page === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  render();
}

function time(start) {
  requestAnimationFrame(() => setTimeout(() => {
    document.getElementById('timer').textContent = `Loaded in ${Math.round(performance.now() - start)} ms`;
  }));
}

show(page);
time(0);

// The fix: switch pages without reloading. Each URL still works on its own.
if (!slow) {
  document.querySelector('nav').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const start = performance.now();
    if (a.dataset.page !== page) history.pushState(null, '', a.href);
    show(a.dataset.page);
    time(start);
  });
  addEventListener('popstate', () => {
    const file = location.pathname.split('/').pop().replace('.html', '') || 'index';
    show(Object.keys(PAGES).find(k => PAGES[k][0] === file) || 'all');
  });
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
