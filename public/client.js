const API_BASE = window.location.protocol.startsWith('http') && window.location.port === '3000'
  ? `${window.location.origin}/api`
  : 'http://localhost:3000/api';

document.getElementById('api-base-label').textContent = API_BASE;

async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    const data = await response.json();
    return { status: response.status, ok: response.ok, data };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

function renderOutput(elementId, result) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.textContent = JSON.stringify(result, null, 2);
  el.className = `output ${result.ok ? 'success' : 'error'}`;
}

async function getUsers() {
  const result = await makeRequest(`${API_BASE}/users`);
  renderOutput('usersResult', result);
}

async function createUser(event) {
  event.preventDefault();
  const nameInput = document.getElementById('userName');
  const emailInput = document.getElementById('userEmail');

  const result = await makeRequest(`${API_BASE}/users`, {
    method: 'POST',
    body: JSON.stringify({
      name: nameInput.value.trim(),
      email: emailInput.value.trim()
    })
  });

  renderOutput('createResult', result);

  if (result.ok) {
    nameInput.value = '';
    emailInput.value = '';
    getUsers();
  }
}

async function getUser() {
  const userId = document.getElementById('userId').value.trim();
  if (!userId) {
    renderOutput('userResult', { ok: false, error: 'Введите ID пользователя' });
    return;
  }

  const result = await makeRequest(`${API_BASE}/users/${userId}`);
  renderOutput('userResult', result);

  if (result.ok && result.data) {
    document.getElementById('updateName').value = result.data.name || '';
    document.getElementById('updateEmail').value = result.data.email || '';
  }
}

async function updateUser() {
  const userId = document.getElementById('userId').value.trim();
  const name = document.getElementById('updateName').value.trim();
  const email = document.getElementById('updateEmail').value.trim();

  if (!userId) {
    renderOutput('userResult', { ok: false, error: 'Введите ID пользователя' });
    return;
  }

  if (!name && !email) {
    renderOutput('userResult', { ok: false, error: 'Укажите новое имя и/или email для обновления' });
    return;
  }

  const payload = {};
  if (name) payload.name = name;
  if (email) payload.email = email;

  const result = await makeRequest(`${API_BASE}/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });

  renderOutput('userResult', result);
  if (result.ok) getUsers();
}

async function deleteUser() {
  const userId = document.getElementById('userId').value.trim();
  if (!userId) {
    renderOutput('userResult', { ok: false, error: 'Введите ID пользователя' });
    return;
  }

  const result = await makeRequest(`${API_BASE}/users/${userId}`, {
    method: 'DELETE'
  });

  renderOutput('userResult', result);
  if (result.ok) getUsers();
}

async function getStatus() {
  const result = await makeRequest(`${API_BASE}/status`);
  renderOutput('statusResult', result);
}

document.getElementById('btn-get-users').addEventListener('click', getUsers);
document.getElementById('create-user-form').addEventListener('submit', createUser);
document.getElementById('btn-get-user').addEventListener('click', getUser);
document.getElementById('btn-update-user').addEventListener('click', updateUser);
document.getElementById('btn-delete-user').addEventListener('click', deleteUser);
document.getElementById('btn-get-status').addEventListener('click', getStatus);

getUsers();
