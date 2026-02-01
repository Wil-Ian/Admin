document.addEventListener("DOMContentLoaded", async () => {
    await loadOverview();
});

async function loadOverview() {
    // Fetch users
    try {
        const res = await fetch('../../php/fetch_users.php');
        const users = await res.json();
        document.getElementById('totalUsers').textContent = users.length;
    } catch (err) {
        console.error(err);
        document.getElementById('totalUsers').textContent = "Error";
    }

    // Fetch items
    try {
        const res = await fetch('../../php/get_items.php');
        const items = await res.json();
        document.getElementById('totalItems').textContent = items.length;
    } catch (err) {
        console.error(err);
        document.getElementById('totalItems').textContent = "Error";
    }
}
