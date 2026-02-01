let bidSearchBar, bidSearchBtn, bidStatusFilter, bidTableBody;
let allBids = [];

function getBidElements() {
  bidSearchBar = document.querySelector('#bidSearchInput');
  bidSearchBtn = document.querySelector('#bidSearchBtn');
  bidStatusFilter = document.querySelector('#bidStatusFilter');
  bidTableBody = document.querySelector('#bidTable tbody');
}

// fetch bids
function loadBids() {
  const tbody = document.querySelector('#bidTable tbody');
  if (!tbody) {
    console.error('Bid table body not found');
    return;
  }
  
  const statusFilter = document.querySelector('#bidStatusFilter');
  const status = statusFilter ? statusFilter.value : 'all';
  const url = `/api/admin/bids?status=${status}`;
  
  tbody.innerHTML = "<tr><td colspan='9'>Loading bids...</td></tr>";
  
  fetch(url, {
    credentials: 'include'
  })
    .then(res => {
      if (!res.ok) {
        return res.json().then(err => {
          throw new Error(err.error || 'Failed to fetch bids');
        });
      }
      return res.json();
    })
    .then(bids => {
      // checkif response is an error object
      if (bids && bids.error) {
        throw new Error(bids.error);
      }
      // ensure bids is an array
      if (!Array.isArray(bids)) {
        console.error('Expected array but got:', bids);
        throw new Error('Invalid response format');
      }
      allBids = bids;
      renderBidTable(bids);
    })
    .catch(err => {
      console.error('Error loading bids:', err);
      const tbody = document.querySelector('#bidTable tbody');
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan='9'>Error loading bids: ${err.message || 'Unknown error'}</td></tr>`;
      }
    });
}

// table render
function renderBidTable(bids) {
  const tbody = document.querySelector('#bidTable tbody');
  
  if (!tbody) {
    console.error('Bid table body not found');
    return;
  }
  
  tbody.innerHTML = "";

  if (!bids || bids.length === 0) {
    tbody.innerHTML = "<tr><td colspan='9'>No bids found.</td></tr>";
    return;
  }

  bids.forEach(bid => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${bid.bid_id}</td>
      <td>${bid.item_name || '—'}</td>
      <td>${bid.owner_name || '—'}</td>
      <td>${bid.category || '—'}</td>
      <td>${bid.starting_price ? '₱' + bid.starting_price : '—'}</td>
      <td>${bid.highest_bid ? '₱' + bid.highest_bid : '—'}</td>
      <td>${bid.total_bids || 0}</td>
      <td>${bid.status}</td>
      <td>
        <button class="btn btn-view" data-id="${bid.bid_id}">View</button>
        <button class="btn btn-delete" data-id="${bid.bid_id}">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });

  attachButtonEvents();
}

function applyFilters() {
  if (!bidSearchBar || !bidStatusFilter) {
    getBidElements();
  }
  
  if (!bidSearchBar || !bidStatusFilter) {
    return;
  }
  
  const searchValue = bidSearchBar.value.toLowerCase();
  const statusValue = bidStatusFilter.value;

  const filtered = allBids.filter(bid => {
    const matchSearch =
      (bid.item_name && bid.item_name.toLowerCase().includes(searchValue)) ||
      (bid.owner_name && bid.owner_name.toLowerCase().includes(searchValue)) ||
      (bid.category && bid.category.toLowerCase().includes(searchValue)) ||
      (bid.bid_id && bid.bid_id.toString().includes(searchValue));

    const matchStatus = statusValue === 'all' || bid.status === statusValue;

    return matchSearch && matchStatus;
  });

  renderBidTable(filtered);
}


// action btns
function attachButtonEvents() {
  // View
  document.querySelectorAll('#bidTable .btn-view').forEach(btn =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const bid = allBids.find(b => b.bid_id == id);
      if (bid) showBidModal(bid);
    })
  );

  // Delete
  document.querySelectorAll('#bidTable .btn-delete').forEach(btn =>
    btn.addEventListener('click', () => deleteBid(btn.dataset.id))
  );
}

function showBidModal(bid) {
  document.getElementById('modalBidId').textContent = bid.bid_id;
  document.getElementById('modalBidItem').textContent = bid.item_name || '—';
  document.getElementById('modalBidOwner').textContent = bid.owner_name || '—';
  document.getElementById('modalBidCategory').textContent = bid.category || '—';
  document.getElementById('modalBidStarting').textContent = bid.starting_price 
    ? '₱' + bid.starting_price 
    : '—';
  document.getElementById('modalBidHighest').textContent = bid.highest_bid 
    ? '₱' + bid.highest_bid 
    : '—';
  document.getElementById('modalBidTotal').textContent = bid.total_bids || 0;
  document.getElementById('modalBidStatus').textContent = bid.status;
  document.getElementById('modalBidCreated').textContent = bid.created_at 
    ? new Date(bid.created_at).toLocaleString() 
    : '—';
  
  document.getElementById('bidStatusSelect').value = bid.status;
  document.getElementById('bidUpdateBtn').dataset.id = bid.bid_id;
  document.getElementById('bidDeleteBtn').dataset.id = bid.bid_id;

  document.getElementById('bidModal').style.display = 'block';
}

function updateBidStatus(bidId, newStatus) {
  fetch(`/api/admin/bids/${bidId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ status: newStatus })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert('Status updated!');
        document.getElementById('bidModal').style.display = 'none';
        loadBids();
      } else {
        alert('Error updating status: ' + (data.error || 'Unknown error'));
      }
    })
    .catch(() => alert('Request failed.'));
}

// delete
function deleteBid(bidId) {
  if (!confirm('Are you sure you want to delete this bid?')) return;

  fetch(`/api/admin/bids/${bidId}`, {
    method: 'DELETE',
    credentials: 'include'
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert('Bid deleted!');
        document.getElementById('bidModal').style.display = 'none';
        loadBids();
      } else {
        alert('Error deleting bid.');
      }
    })
    .catch(() => alert('Request failed.'));
}

// event listeners for modal
document.addEventListener('DOMContentLoaded', function() {
  getBidElements();
  if (document.getElementById('bidTable')) {
    if (bidSearchBtn) bidSearchBtn.addEventListener('click', applyFilters);
    if (bidStatusFilter) bidStatusFilter.addEventListener('change', () => {
      loadBids();
    });
    if (bidSearchBar) {
      bidSearchBar.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') applyFilters();
      });
    }

    // Update button
    const bidUpdateBtn = document.getElementById('bidUpdateBtn');
    if (bidUpdateBtn) {
      bidUpdateBtn.addEventListener('click', () => {
        const bidId = bidUpdateBtn.dataset.id;
        const newStatus = document.getElementById('bidStatusSelect').value;
        updateBidStatus(bidId, newStatus);
      });
    }

    // Delete button
    const bidDeleteBtn = document.getElementById('bidDeleteBtn');
    if (bidDeleteBtn) {
      bidDeleteBtn.addEventListener('click', () => {
        const bidId = bidDeleteBtn.dataset.id;
        deleteBid(bidId);
      });
    }

    // Close modal
    const bidModal = document.getElementById('bidModal');
    const bidCloseBtn = bidModal ? bidModal.querySelector('.close-btn') : null;
    if (bidCloseBtn) {
      bidCloseBtn.addEventListener('click', () => {
        bidModal.style.display = 'none';
      });
    }

    if (bidModal) {
      window.addEventListener('click', (event) => {
        if (event.target === bidModal) {
          bidModal.style.display = 'none';
        }
      });
    }
  }
});
