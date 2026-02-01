const tableBody = document.getElementById("reportsTableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("issueFilter");
const applyFilterBtn = document.getElementById("applyFilter");
const searchBtn = document.getElementById("searchBtn");

let reportsData = [];

// Helper to extract issue type from subject e.g. "[Technical] Something"
function getIssueType(subject) {
    const match = subject.match(/^\[(.*?)\]/);
    return match ? match[1] : 'Other';
}

// Display reports in table
function displayReports(reports) {
    tableBody.innerHTML = '';

    if (reports.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="8">No reports found.</td></tr>`;
        return;
    }

    reports.forEach(report => {
        const tr = document.createElement('tr');
        tr.dataset.reportId = report.report_id; // store report id in row

        const issueType = getIssueType(report.subject);
        const plainSubject = report.subject.replace(/^\[.*?\]\s*/, '');

        // Disable buttons conditionally
        const isResolved = report.status === 'Resolved' || report.status === 'Closed';
        const respondDisabled = report.status === 'Closed';
        const resolveDisabled = report.status === 'Resolved' || report.status === 'Closed';
        const closeDisabled = report.status === 'Closed';

        tr.innerHTML = `
            <td>${report.report_id}</td>
            <td>${report.user_name}</td>
            <td>${issueType}</td>
            <td>${plainSubject}</td>
            <td class="status">${report.status}</td>
            <td class="response">${report.response || ''}</td>
            <td>${report.created_at}</td>
            <td>
                <button class="btn btn-respond" ${respondDisabled ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>Respond</button>
                <button class="btn btn-resolve" ${resolveDisabled ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>Resolve</button>
                <button class="btn btn-close" ${closeDisabled ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>Close</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    setupActionButtons();
}

// Load reports from server
async function loadReports() {
    try {
        // file already moved
        const res = await fetch('../../php/admin_reports.php', { credentials: 'include' });
        const data = await res.json();

        if (Array.isArray(data)) {
            reportsData = data;
            displayReports(reportsData);
        } else {
            alert('Failed to load reports: ' + (data.error || 'Unknown error'));
        }
    } catch (err) {
        console.error(err);
        alert('Server error while fetching reports.');
    }
}

// Apply filters and search
function applyFilters() {
    const status = statusFilter.value.toLowerCase();
    const category = categoryFilter.value.toLowerCase();
    const search = searchInput.value.toLowerCase();

    const filtered = reportsData.filter(report => {
        const issueType = getIssueType(report.subject).toLowerCase();
        const matchesStatus = !status || report.status.toLowerCase() === status;
        const matchesCategory = !category || issueType === category.toLowerCase();
        const matchesSearch = !search ||
            report.report_id.toString().includes(search) ||
            report.user_name.toLowerCase().includes(search) ||
            issueType.includes(search);
        return matchesStatus && matchesCategory && matchesSearch;
    });

    displayReports(filtered);
}

// Setup button event listeners for admin actions
function setupActionButtons() {
    document.querySelectorAll(".btn-respond").forEach(btn => {
        btn.addEventListener("click", async (e) => {
            if (btn.disabled) return;
            const tr = e.target.closest("tr");
            const reportId = tr.dataset.reportId;
            const response = prompt("Enter your response:");
            if (!response) return;

            await updateReport(reportId, 'Respond', response);
        });
    });

    document.querySelectorAll(".btn-resolve").forEach(btn => {
        btn.addEventListener("click", async (e) => {
            if (btn.disabled) return;
            const tr = e.target.closest("tr");
            const reportId = tr.dataset.reportId;
            await updateReport(reportId, 'Resolved');
        });
    });

    document.querySelectorAll(".btn-close").forEach(btn => {
        btn.addEventListener("click", async (e) => {
            if (btn.disabled) return;
            const tr = e.target.closest("tr");
            const reportId = tr.dataset.reportId;
            await updateReport(reportId, 'Closed');
        });
    });
}

// Send update to server
async function updateReport(reportId, action, response = null) {
    try {
        const res = await fetch('../../php/update_reports.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            credentials: 'include',
            body: JSON.stringify({report_id: reportId, action, response})
        });
        const data = await res.json();

        if (data.success) {
            // Update local table row
            const row = tableBody.querySelector(`tr[data-report-id="${reportId}"]`);
            if (row) {
                if (action === 'Respond') row.querySelector('.response').textContent = response;
                else row.querySelector('.status').textContent = action;
            }
            alert('Report updated successfully!');
            // Refresh buttons state
            applyFilters();
        } else {
            alert('Failed to update report: ' + (data.error || 'Unknown error'));
        }
    } catch (err) {
        console.error(err);
        alert('Server error while updating report.');
    }
}

// Event listeners
applyFilterBtn.addEventListener('click', applyFilters);
searchBtn.addEventListener('click', applyFilters);
searchInput.addEventListener('keyup', e => {
    if (e.key === 'Enter') applyFilters();
});

// Initial load
loadReports();
