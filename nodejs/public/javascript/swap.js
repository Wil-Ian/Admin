let swapSearchBar, swapSearchBtn, swapStatusFilter, swapTableBody;
let allSwaps = [];

function getSwapElements() {
  swapSearchBar = document.querySelector('#swapSearchInput');
  swapSearchBtn = document.querySelector('#swapSearchBtn');
  swapStatusFilter = document.querySelector('#swapStatusFilter');
  swapTableBody = document.querySelector('#swapTable tbody');
}

// fetchswaps
function loadSwaps() {
  const tbody = document.querySelector('#swapTable tbody');
  if (!tbody) {
    console.error('Swap table body not found');
    return;
  }
  
  const statusFilter = document.querySelector('#swapStatusFilter');
  const status = statusFilter ? statusFilter.value : 'all';
  const url = `/api/admin/swaps?status=${status}`;
  
  tbody.innerHTML = "<tr><td colspan='6'>Loading swaps...</td></tr>";
  
  fetch(url, {
    credentials: 'include'
  })
    .then(res => {
      if (!res.ok) {
        return res.json().then(err => {
          throw new Error(err.error || 'Failed to fetch swaps');
        });
      }
      return res.json();
    })
    .then(swaps => {
      // check if response is an error object
      if (swaps && swaps.error) {
        throw new Error(swaps.error);
      }
      // ensure swaps is an array
      if (!Array.isArray(swaps)) {
        console.error('Expected array but got:', swaps);
        throw new Error('Invalid response format');
      }
      allSwaps = swaps;
      renderSwapTable(swaps);
    })
    .catch(err => {
      console.error('Error loading swaps:', err);
      const tbody = document.querySelector('#swapTable tbody');
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan='6'>Error loading swaps: ${err.message || 'Unknown error'}</td></tr>`;
      }
    });
}

//table render
function renderSwapTable(swaps) {
  const tbody = document.querySelector('#swapTable tbody');
  
  if (!tbody) {
    console.error('Swap table body not found');
    return;
  }
  
  tbody.innerHTML = "";

  if (!swaps || swaps.length === 0) {
    tbody.innerHTML = "<tr><td colspan='6'>No swaps found.</td></tr>";
    return;
  }

  swaps.forEach(swap => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${swap.swap_id}</td>
      <td>${swap.owner_name}</td>
      <td>${swap.offered_item || '—'}</td>
      <td>${swap.requested_item || '—'}</td>
      <td>${swap.status}</td>
      <td>
        <button class="btn btn-view" data-id="${swap.swap_id}">View</button>
        <button class="btn btn-delete" data-id="${swap.swap_id}">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function applyFilters() {
  if (!swapSearchBar || !swapStatusFilter) {
    getSwapElements();
  }
  
  if (!swapSearchBar || !swapStatusFilter) {
    return;
  }
  
  const searchValue = swapSearchBar.value.toLowerCase();
  const statusValue = swapStatusFilter.value;

  const filtered = allSwaps.filter(swap => {
    const matchSearch =
      (swap.owner_name && swap.owner_name.toLowerCase().includes(searchValue)) ||
      (swap.offered_item && swap.offered_item.toLowerCase().includes(searchValue)) ||
      (swap.requested_item && swap.requested_item.toLowerCase().includes(searchValue)) ||
      (swap.swap_id && swap.swap_id.toString().includes(searchValue));

    const matchStatus = statusValue === 'all' || swap.status === statusValue;

    return matchSearch && matchStatus;
  });

  renderSwapTable(filtered);
}


// action buttons using event delegation
function setupButtonEventDelegation() {
  const swapTable = document.getElementById('swapTable');
  if (!swapTable) {
    console.error('Swap table not found for event delegation');
    return;
  }

  // event delegation on the table body
  swapTable.addEventListener('click', (e) => {
    const target = e.target;
    
    // view button
    if (target.classList.contains('btn-view')) {
      e.preventDefault();
      e.stopPropagation();
      const id = target.dataset.id;
      console.log('View button clicked for swap ID:', id);
      console.log('All swaps:', allSwaps);
      const swap = allSwaps.find(s => s.swap_id == id);
      if (swap) {
        console.log('Found swap:', swap);
        showSwapModal(swap);
      } else {
        console.error('Swap not found with id:', id, 'Available IDs:', allSwaps.map(s => s.swap_id));
        alert('Swap data not found. Please refresh the page.');
      }
    }
    
    // delete button
    if (target.classList.contains('btn-delete')) {
      e.preventDefault();
      e.stopPropagation();
      const id = target.dataset.id;
      deleteSwap(id);
    }
  });
}

//swap modal
function showSwapModal(swap) {
  try {
    const modalSwapId = document.getElementById('modalSwapId');
    const modalSwapOwner = document.getElementById('modalSwapOwner');
    const modalOfferedItem = document.getElementById('modalOfferedItem');
    const modalRequestedItem = document.getElementById('modalRequestedItem');
    const modalSwapStatus = document.getElementById('modalSwapStatus');
    const modalSwapDate = document.getElementById('modalSwapDate');
    const modalSwapCreated = document.getElementById('modalSwapCreated');
    const swapStatusSelect = document.getElementById('swapStatusSelect');
    const swapUpdateBtn = document.getElementById('swapUpdateBtn');
    const swapDeleteBtn = document.getElementById('swapDeleteBtn');
    const swapModal = document.getElementById('swapModal');

    if (!swapModal) {
      console.error('Swap modal element not found');
      return;
    }

    if (modalSwapId) modalSwapId.textContent = swap.swap_id || '—';
    if (modalSwapOwner) modalSwapOwner.textContent = swap.owner_name || '—';
    if (modalOfferedItem) modalOfferedItem.textContent = swap.offered_item || '—';
    if (modalRequestedItem) modalRequestedItem.textContent = swap.requested_item || '—';
    if (modalSwapStatus) modalSwapStatus.textContent = swap.status || '—';
    if (modalSwapDate) {
      modalSwapDate.textContent = swap.date_requested 
        ? new Date(swap.date_requested).toLocaleDateString() 
        : '—';
    }
    if (modalSwapCreated) {
      modalSwapCreated.textContent = swap.created_at 
        ? new Date(swap.created_at).toLocaleString() 
        : '—';
    }
    
    if (swapStatusSelect) swapStatusSelect.value = swap.status || 'pending';
    if (swapUpdateBtn) swapUpdateBtn.dataset.id = swap.swap_id;
    if (swapDeleteBtn) swapDeleteBtn.dataset.id = swap.swap_id;

    swapModal.style.display = 'block';
  } catch (error) {
    console.error('Error showing swap modal:', error);
    alert('Error displaying swap details. Please check the console for details.');
  }
}

function updateSwapStatus(swapId, newStatus) {
  fetch(`/api/admin/swaps/${swapId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ status: newStatus })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert('Status updated!');
        document.getElementById('swapModal').style.display = 'none';
        loadSwaps();
      } else {
        alert('Error updating status: ' + (data.error || 'Unknown error'));
      }
    })
    .catch(() => alert('Request failed.'));
}

function deleteSwap(swapId) {
  if (!confirm('Are you sure you want to delete this swap?')) return;

  fetch(`/api/admin/swaps/${swapId}`, {
    method: 'DELETE',
    credentials: 'include'
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert('Swap deleted!');
        document.getElementById('swapModal').style.display = 'none';
        loadSwaps();
      } else {
        alert('Error deleting swap.');
      }
    })
    .catch(() => alert('Request failed.'));
}

// event listeners
document.addEventListener('DOMContentLoaded', function() {
  getSwapElements();
  
  if (document.getElementById('swapTable')) {
    setupButtonEventDelegation();
    
    if (swapSearchBtn) swapSearchBtn.addEventListener('click', applyFilters);
    if (swapStatusFilter) swapStatusFilter.addEventListener('change', () => {
      loadSwaps();
    });
    if (swapSearchBar) {
      swapSearchBar.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') applyFilters();
      });
    }
    
    // load swaps on page load since swap tab is active already
    loadSwaps();

    const swapUpdateBtn = document.getElementById('swapUpdateBtn');
    if (swapUpdateBtn) {
      swapUpdateBtn.addEventListener('click', () => {
        const swapId = swapUpdateBtn.dataset.id;
        const newStatus = document.getElementById('swapStatusSelect').value;
        updateSwapStatus(swapId, newStatus);
      });
    }

    const swapDeleteBtn = document.getElementById('swapDeleteBtn');
    if (swapDeleteBtn) {
      swapDeleteBtn.addEventListener('click', () => {
        const swapId = swapDeleteBtn.dataset.id;
        deleteSwap(swapId);
      });
    }

    const swapModal = document.getElementById('swapModal');
    const swapCloseBtn = swapModal ? swapModal.querySelector('.close-btn') : null;
    if (swapCloseBtn) {
      swapCloseBtn.addEventListener('click', () => {
        swapModal.style.display = 'none';
      });
    }

    if (swapModal) {
      window.addEventListener('click', (event) => {
        if (event.target === swapModal) {
          swapModal.style.display = 'none';
        }
      });
    }
  }
});
