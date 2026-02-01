// =============================
// ACTIVE LINK HIGHLIGHT
// =============================
const links = document.querySelectorAll('.sidebar nav ul li a');
links.forEach(link => {
  link.addEventListener('click', () => {
    links.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

// =============================
// SEARCH + FILTER
// =============================
const searchBar = document.querySelector('.filters-search .search-bar');
const searchBtn = document.querySelector('.filters-search .search-btn');
const roleFilter = document.querySelector('#roleFilter');
const tableBody = document.querySelector('#userTable tbody');

let allUsers = [];

// =============================
// FETCH USERS
// =============================
function loadUsers() {
  console.log("Loading users...");

  fetch('../../php/fetch_users.php')
    .then(res => res.json())
    .then(data => {
      console.log('Response:', data);

      // ✅ HANDLE BACKEND ERRORS
      if (data.error) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="5">${data.error}</td>
          </tr>
        `;
        return;
      }

      allUsers = data;
      renderTable(data);
    })
    .catch(err => {
      console.error(err);
      tableBody.innerHTML = `
        <tr>
          <td colspan="5">Failed to load users</td>
        </tr>
      `;
    });
}

// =============================
// RENDER TABLE
// =============================
function renderTable(users) {
  tableBody.innerHTML = "";

  if (!users || users.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5">No users found</td>
      </tr>
    `;
    return;
  }

  users.forEach(user => {
    let requests = [];
    if (user.hasBidRequest) requests.push('<span class="badge bid">Bid</span>');
    if (user.hasSwapRequest) requests.push('<span class="badge swap">Swap</span>');

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${user.name}</td>
      <td>${user.role}</td>
      <td>${user.email}</td>
      <td>${requests.join(' ') || 'None'}</td>
      <td>
        <button class="btn btn-view" data-id="${user.user_id}">View</button>
        <button class="btn btn-delete" data-id="${user.user_id}">Delete</button>
      </td>
    `;

    tableBody.appendChild(row);
  });

  attachButtonEvents();
}

// =============================
// SEARCH + FILTER APPLY
// =============================
function applyFilters() {
  const searchValue = searchBar.value.toLowerCase();
  const roleValue = roleFilter.value.toLowerCase();

  const filtered = allUsers.filter(user => {
    const matchSearch =
      user.name.toLowerCase().includes(searchValue) ||
      user.email.toLowerCase().includes(searchValue);

    const matchRole =
      !roleValue || user.role.toLowerCase() === roleValue;

    return matchSearch && matchRole;
  });

  renderTable(filtered);
}

searchBtn.addEventListener('click', applyFilters);

// =============================
// SHOW USER MODAL
// =============================
function showUserModal(user) {
  // Handle backend errors
  if (user.error) {
    alert(user.error);
    return;
  }

  // Remove existing modal if any
  const existing = document.querySelector('.user-modal');
  if (existing) existing.remove();

  // Create modal
  const modal = document.createElement('div');
  modal.classList.add('user-modal');
  modal.innerHTML = `
    <div class="modal-content">
      <button class="close-modal">X</button>
      <h3>${user.name}</h3>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Contact Number:</strong> ${user.contact_number || 'N/A'}</p>
      <p><strong>Address:</strong> ${user.address || 'N/A'}</p>
      <p><strong>Role:</strong> ${user.role}</p>
      <p><strong>Date Joined:</strong> ${user.date_joined || 'N/A'}</p>
      <p><strong>Created At:</strong> ${user.created_at || 'N/A'}</p>
      <p><strong>Updated At:</strong> ${user.updated_at || 'N/A'}</p>
    </div>
  `;

  document.body.appendChild(modal);

  // Close modal on X click
  modal.querySelector('.close-modal').addEventListener('click', () => modal.remove());

  // Close modal if clicking outside content
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.remove();
  });
}


// =============================
// ACTION BUTTONS
// =============================
function attachButtonEvents() {

  // VIEW
  document.querySelectorAll('.btn-view').forEach(btn =>
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      try {
        const res = await fetch('../../php/fetch_user_details.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: id })
        });
        const user = await res.json();
        showUserModal(user);
      } catch {
        alert('Failed to load user details');
      }
    })
  );

  // DELETE
  document.querySelectorAll('.btn-delete').forEach(btn =>
    btn.addEventListener('click', () => deleteUser(btn.dataset.id))
  );
}

// =============================
// DELETE USER
// =============================
function deleteUser(id) {
  if (!confirm('Are you sure you want to delete this user?')) return;

  fetch('../../php/delete_user.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) loadUsers();
      else alert('Delete failed');
    });
}

// =============================
// INIT
// =============================
window.addEventListener('DOMContentLoaded', loadUsers);
