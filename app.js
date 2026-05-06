'use strict';

const STORAGE_KEY = 'claude-todos';

let todos = [];
let currentFilter = 'all';
let editingId = null;

function loadTodos() {
  try {
    todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    todos = [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function getFiltered() {
  if (currentFilter === 'active')    return todos.filter(t => !t.completed);
  if (currentFilter === 'completed') return todos.filter(t => t.completed);
  return todos;
}

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return false;
  todos.push({ id: Date.now(), text: trimmed, completed: false });
  saveTodos();
  render();
  return true;
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  if (editingId === id) editingId = null;
  saveTodos();
  render();
}

function updateTodo(id, text) {
  const trimmed = text.trim();
  if (!trimmed) {
    deleteTodo(id);
    return;
  }
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.text = trimmed;
    saveTodos();
  }
  editingId = null;
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  render();
}

function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (todo.completed ? ' completed' : '');
  li.dataset.id = todo.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'checkbox';
  checkbox.checked = todo.completed;
  checkbox.addEventListener('change', () => toggleTodo(todo.id));

  li.appendChild(checkbox);

  if (editingId === todo.id) {
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = todo.text;
    editInput.maxLength = 200;

    const commit = () => updateTodo(todo.id, editInput.value);

    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter')  commit();
      if (e.key === 'Escape') { editingId = null; render(); }
    });
    editInput.addEventListener('blur', commit);
    li.appendChild(editInput);

    requestAnimationFrame(() => {
      editInput.focus();
      editInput.selectionStart = editInput.value.length;
    });
  } else {
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;
    span.title = 'ダブルクリックで編集';
    span.addEventListener('dblclick', () => {
      editingId = todo.id;
      render();
    });
    li.appendChild(span);
  }

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = '×';
  deleteBtn.title = '削除';
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  li.appendChild(deleteBtn);
  return li;
}

function render() {
  const list     = document.getElementById('todo-list');
  const countEl  = document.getElementById('count');
  const clearBtn = document.getElementById('clear-btn');

  const filtered = getFiltered();
  list.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = currentFilter === 'completed'
      ? '完了済みのタスクはありません'
      : currentFilter === 'active'
      ? '未完了のタスクはありません'
      : 'タスクを追加してみましょう';
    list.appendChild(empty);
  } else {
    filtered.forEach(todo => list.appendChild(createTodoElement(todo)));
  }

  const activeCount = todos.filter(t => !t.completed).length;
  const hasCompleted = todos.some(t => t.completed);

  countEl.textContent = activeCount === 0
    ? 'すべて完了しました'
    : `${activeCount} 件のタスクが残っています`;

  clearBtn.disabled = !hasCompleted;

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });
}

// ---- Event wiring ----

const input  = document.getElementById('new-todo');
const addBtn = document.getElementById('add-btn');

addBtn.addEventListener('click', () => {
  if (addTodo(input.value)) input.value = '';
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && addTodo(input.value)) input.value = '';
});

document.getElementById('filters').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  render();
});

document.getElementById('clear-btn').addEventListener('click', clearCompleted);

// ---- Init ----
loadTodos();
render();
