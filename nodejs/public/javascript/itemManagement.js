const tableBody = document.querySelector("#itemTable tbody");
const searchInput = document.querySelector("#searchInput");
const typeFilter = document.querySelector("#typeFilter");
const statusFilter = document.querySelector("#statusFilter");
const categoryFilter = document.querySelector("#categoryFilter");
const applyFilterBtn = document.querySelector("#applyFilter");

let items = [];

// === FETCH ITEMS ===
async function fetchItems() {
  try {
    const res = await fetch("/api/admin/items", {
      credentials: 'include'
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    items = await res.json();
    renderTable(items);
  } catch (err) {
    console.error("Error fetching items:", err);
    tableBody.innerHTML = `<tr><td colspan="9">Failed to load items. ${err.message}</td></tr>`;
  }
}

// === RENDER TABLE ===
function renderTable(data) {
  tableBody.innerHTML = "";

  if (!data || data.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="9">No items found</td></tr>`;
    return;
  }

  data.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.title}</td>
      <td>${item.owner_name}</td>
      <td>${item.category || "—"}</td>
      <td>${item.condition || "—"}</td>
      <td>${item.status}</td>
      <td>${item.type}</td>
      <td>${item.estimated_value ? "₱" + item.estimated_value : "—"}</td>
      <td>${item.auction_start_price ? "₱" + item.auction_start_price : "—"}</td>
      <td>
        <button class="btn btn-view" data-id="${item.item_id}">View</button>
        <button class="btn btn-remove" data-id="${item.item_id}">Remove</button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  attachButtonEvents();
}

// === ATTACH BUTTON EVENTS ===
function attachButtonEvents() {
  document.querySelectorAll(".btn-view").forEach((btn) => {
    btn.onclick = () => {
      const itemId = btn.dataset.id;
      const item = items.find((i) => i.item_id == itemId);
      if (!item) return;

      document.getElementById("modalTitle").textContent = item.title;
      document.getElementById("modalOwner").textContent = "Owner: " + item.owner_name;
      document.getElementById("modalCategory").textContent = item.category || "—";
      document.getElementById("modalCondition").textContent = item.condition || "—";
      document.getElementById("modalStatus").textContent = item.status;
      document.getElementById("modalType").textContent = item.type;
      document.getElementById("modalValue").textContent = item.estimated_value ? "₱" + item.estimated_value : "—";
      document.getElementById("modalStart").textContent = item.auction_start_price ? "₱" + item.auction_start_price : "—";
      document.getElementById("modalDate").textContent = new Date(item.date_posted).toLocaleString();
      document.getElementById("modalDuration").textContent = item.auction_duration ? item.auction_duration + " hrs" : "—";
      document.getElementById("modalDesc").textContent = item.description || "No description provided.";

      document.getElementById("itemModal").style.display = "block";
    };
  });

 document.querySelectorAll(".btn-remove").forEach((btn) => {
   btn.onclick = async () => {
     const itemId = btn.dataset.id;

     if (!confirm("Are you sure you want to delete this item?")) return;

     try {
       const res = await fetch(`/api/admin/items/${itemId}`, {
         method: "DELETE",
         credentials: 'include'
       });

       const data = await res.json();

       if (data.success) {
         alert("Item deleted successfully!");
         // Refresh the list
         fetchItems();
       } else {
        alert(data.error || "Failed to delete item.");
       }
     } catch (err) {
       console.error("Error deleting item:", err);
       alert("⚠️ Error deleting item. Check console.");
     }
   };
 });


  // Close modal
  document.querySelector(".close-btn").onclick = () => {
    document.getElementById("itemModal").style.display = "none";
  };

  window.onclick = (event) => {
    const modal = document.getElementById("itemModal");
    if (event.target === modal) modal.style.display = "none";
  };
}

// === SEARCH + FILTER ===
function applyFilters() {
  const search = searchInput.value.toLowerCase().trim();
  const type = typeFilter.value;
  const status = statusFilter.value;
  const category = categoryFilter.value;

  const filtered = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search) ||
      item.owner_name.toLowerCase().includes(search) ||
      (item.category && item.category.toLowerCase().includes(search)) ||
      (item.description && item.description.toLowerCase().includes(search));

    const matchesType = type ? item.type === type : true;
    const matchesStatus = status ? item.status === status : true;
    const matchesCategory = category ? item.category === category : true;

    return matchesSearch && matchesType && matchesStatus && matchesCategory;
  });

  renderTable(filtered);
}


// === EVENT LISTENERS ===
document.getElementById("searchBtn").addEventListener("click", applyFilters);
document.getElementById("applyFilter").addEventListener("click", applyFilters);


searchInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") applyFilters();
});

// Initialize on page load
fetchItems();
