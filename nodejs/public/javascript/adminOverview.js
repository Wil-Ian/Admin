document.addEventListener("DOMContentLoaded", async () => {
    await loadOverview();
});

async function loadOverview() {
    // Fetch user count
    try {
        const res = await fetch('/api/admin/users/count', {
            credentials: 'include'
        });
        const data = await res.json();
        document.getElementById('totalUsers').textContent = data.count || 0;
    } catch (err) {
        document.getElementById('totalUsers').textContent = "Error";
    }

    // Fetch item count
    try {
        const res = await fetch('/api/admin/items/count', {
            credentials: 'include'
        });
        const data = await res.json();
        document.getElementById('totalItems').textContent = data.count || 0;
    } catch (err) {
        document.getElementById('totalItems').textContent = "Error";
    }
}
