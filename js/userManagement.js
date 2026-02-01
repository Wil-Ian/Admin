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
// SEARCH + FILTER FUNCTION
// =============================
const searchBar = document.querySelector('.filters-search .search-bar');
const searchBtn = document.querySelector('.filters-search .search-btn');
const roleFilter = document.querySelector('#roleFilter');
const statusFilter = document.querySelector('#statusFilter');
const filterBtn = document.querySelector('#applyFilter');
const tableBody = document.querySelector('#userTable tbody');

let allUsers = []; // will hold fetched users

// =============================
// FETCH USERS FROM DATABASE
// =============================
function loadUsers() {
  console.log("Loading users...");
  fetch('../../php/fetch_users.php')
    .then(res => res.json())
    .then(users => {
      console.log(users);
      allUsers = users;
      renderTable(users);
    })
    .catch(err => {
      console.error(err);
      tableBody.innerHTML = "<tr><td colspan='6'>Error loading users.</td></tr>";
    });
}

// =============================
// RENDER TABLE DATA
// =============================
function renderTable(users) {
    const tableBody = document.querySelector("#userTable tbody");
    tableBody.innerHTML = "";

    if (!users.length) {
        tableBody.innerHTML = "<tr><td colspan='6'>No users found.</td></tr>";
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
            <td>${user.status}</td>
            <td>${requests.join(' ') || 'None'}</td>
            <td>
                <button class="btn btn-view" data-id="${user.user_id}">View</button>
                ${
                    user.status && user.status.toLowerCase() === "pending"
                        ? `<button class="btn btn-approve" data-id="${user.user_id}">Approve</button>`
                        : user.status && user.status.toLowerCase() === "suspended"
                            ? `<button class="btn btn-activate" data-id="${user.user_id}">Activate</button>`
                            : `<button class="btn btn-suspend" data-id="${user.user_id}">Suspend</button>`
                }
                <button class="btn btn-delete" data-id="${user.user_id}">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    attachButtonEvents(); // make sure you attach your click handlers
}

// =============================
// FILTER & SEARCH FUNCTIONALITY
// =============================
function applyFilters() {
  const searchValue = searchBar.value.toLowerCase();
  const roleValue = roleFilter.value.toLowerCase();
  const statusValue = statusFilter.value.toLowerCase();

  const filtered = allUsers.filter(user => {
    const matchSearch =
      user.name.toLowerCase().includes(searchValue) ||
      user.email.toLowerCase().includes(searchValue);

    const matchRole = !roleValue || user.role.toLowerCase() === roleValue;
    const matchStatus = !statusValue || user.status.toLowerCase() === statusValue;

    return matchSearch && matchRole && matchStatus;
  });

  renderTable(filtered);
}

if (filterBtn) filterBtn.addEventListener('click', applyFilters);
if (searchBtn) searchBtn.addEventListener('click', applyFilters);

// =============================
// ACTION BUTTONS
// =============================
function attachButtonEvents() {
  // View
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
        } catch (err) {
            alert('Failed to load user details');
        }
    })
  );

  // Suspend
  document.querySelectorAll('.btn-suspend').forEach(btn =>
    btn.addEventListener('click', () => updateUserStatus(btn.dataset.id, 'Suspended'))
  );

  // Approve
  document.querySelectorAll('.btn-approve').forEach(btn =>
    btn.addEventListener('click', () => updateUserStatus(btn.dataset.id, 'Active'))
  );

  // Activate
  document.querySelectorAll('.btn-activate').forEach(btn =>
    btn.addEventListener('click', () => updateUserStatus(btn.dataset.id, 'Active'))
  );

  // Delete
  document.querySelectorAll('.btn-delete').forEach(btn =>
    btn.addEventListener('click', () => deleteUser(btn.dataset.id))
  );
}

// =============================
// UPDATE STATUS
// =============================
function updateUserStatus(id, status) {
  const action = status === 'Suspended' ? 'suspend' : status === 'Active' ? 'activate' : 'update';
  if (!confirm(`Are you sure you want to ${action} this user?`)) return;

  fetch('../../php/update_user.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status }),
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        loadUsers(); // Reload the table to reflect the updated status
      } else {
        alert('Error updating user status: ' + (data.error || 'Unknown error'));
      }
    })
    .catch(() => alert('Request failed.'));
}

function showUserModal(user) {
    // Remove existing modal if any
    const existingModal = document.querySelector('.user-modal');
    if (existingModal) existingModal.remove();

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
            <p><strong>Account Created:</strong> ${user.created_at || 'N/A'}</p>
            <p><strong>Last Updated:</strong> ${user.updated_at || 'N/A'}</p>

        </div>
    `;
    document.body.appendChild(modal);

    // Close button
    modal.querySelector('.close-modal').addEventListener('click', () => modal.remove());

    // Close modal if clicking outside
    modal.addEventListener('click', e => {
        if (e.target === modal) modal.remove();
    });
}

// =============================
// DELETE USER
// =============================
function deleteUser(id) {
  if (!confirm('Are you sure you want to delete this user?')) return;

  fetch('../../php/delete_user.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) loadUsers();
      else alert('Error deleting user.');
    })
    .catch(() => alert('Request failed.'));
}

// =============================
// INITIAL LOAD
// =============================
window.addEventListener('DOMContentLoaded', loadUsers);

