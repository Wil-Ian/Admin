// For switching between tabs
document.querySelectorAll('#tabs>li').forEach((el, index) =>
    el.addEventListener('click', () => {
        document.querySelector('#container>.active').classList.remove('active');
        document.querySelector(`#container>:nth-child(${index + 1})`).classList.add('active');
    })
);

document.addEventListener('DOMContentLoaded', function () {
    const tabs = document.querySelectorAll('#tabs li');
    const containers = document.querySelectorAll('#container > div');

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and containers
            containers.forEach(div => div.classList.remove('active'));
            tabs.forEach(t => t.classList.remove('active'));

            // Add active class to clicked tab and corresponding container
            tab.classList.add('active');
            containers[index].classList.add('active');
        });
    });

    // Set first tab as active
    if (tabs.length > 0) {
        tabs[0].click();
    }
});

// Search across all columns
function searchSwapFunction() {
    var input, filter, table, tr, td, i, j, txtValue, found;
    input = document.getElementById("swapSearchInput");
    filter = input.value.toUpperCase();
    table = document.getElementById("swap_table");
    tr = table.getElementsByTagName("tr");

    // Start from 1 to skip header row
    for (i = 1; i < tr.length; i++) {
        tr[i].style.display = "none"; 
        td = tr[i].getElementsByTagName("td");
        found = false;

        // Search through all columns except the last one (actions)
        for (j = 0; j < td.length - 1; j++) {
            txtValue = td[j].textContent || td[j].innerText;
            if (txtValue.toUpperCase().indexOf(filter) > -1) {
                found = true;
                break;
            }
        }

        if (found) {
            tr[i].style.display = "";
        }
    }
}

// Search across all columns
function searchBidFunction() {
    var input, filter, table, tr, td, i, j, txtValue, found;
    input = document.getElementById("bidSearchInput");
    filter = input.value.toUpperCase();
    table = document.getElementById("bid_table");
    tr = table.getElementsByTagName("tr");

    // Start from 1 to skip header row
    for (i = 1; i < tr.length; i++) {
        tr[i].style.display = "none"; 
        td = tr[i].getElementsByTagName("td");
        found = false;

        // Search through all columns except the last one (actions)
        for (j = 0; j < td.length - 1; j++) {
            txtValue = td[j].textContent || td[j].innerText;
            if (txtValue.toUpperCase().indexOf(filter) > -1) {
                found = true;
                break;
            }
        }

        if (found) {
            tr[i].style.display = "";
        }
    }
}


// filters
function filterSwapStatus() {
    var input, filter, table, tr, td, i, txtValue;
    input = document.getElementById("swapStatus");
    filter = input.value.toUpperCase();
    table = document.getElementById("swap_table");
    tr = table.getElementsByTagName("tr");

    for (i = 1; i < tr.length; i++) {
        td = tr[i].getElementsByTagName("td")[4];
        if (td) {
            txtValue = td.textContent || td.innerText;
            if (filter === "ALL" || txtValue.toUpperCase().indexOf(filter) > -1) {
                tr[i].style.display = "";
            } else {
                tr[i].style.display = "none";
            }
        }
    }
}


function filterBidStatus() {
    var input, filter, table, tr, td, i, txtValue ;
    input = document.getElementById("bidStatus");
    filter = input.value.toUpperCase();
    table = document.getElementById("bid_table");
    tr = table.getElementsByTagName("tr");

    for (i = 1; i < tr.length; i++) {
        td = tr[i].getElementsByTagName("td")[7];
        if (td) {
            txtValue = td.textContent || td.innerText;
            if (filter === "ALL" || txtValue.toUpperCase().indexOf(filter) > -1) {
                tr[i].style.display = "";
            } else {
                tr[i].style.display = "none";
            }
        }
    }
}

function filterBidCategory() {
    var input, filter, table, tr, td, i, txtValue ;
    input = document.getElementById("bidCategory");
    filter = input.value.toUpperCase();
    table = document.getElementById("bid_table");
    tr = table.getElementsByTagName("tr");

    for (i = 1; i < tr.length; i++) {
        td = tr[i].getElementsByTagName("td")[3];
        if (td) {
            txtValue = td.textContent || td.innerText;
            if (filter === "ALL" || txtValue.toUpperCase().indexOf(filter) > -1) {
                tr[i].style.display = "";
            } else {
                tr[i].style.display = "none";
            }
        }
    }
}

// modal
function openModal(modalId) {
    document.getElementById(modalId).style.display = "block";
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = "none";
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = "none";
    }
}

// delete
function deleteSwap(swapId, modalId) {
    if (confirm('This will permanently delete swap request #' + swapId + '.\nThis action cannot be undone.')) {
        closeModal(modalId);
        window.location.href = '?delete_swap=' + swapId;
    }
}

// delete
function deleteBid(bidId, modalId) {
    if (confirm('This will permanently delete swap request #' + bidId + '.\nThis action cannot be undone.')) {
        closeModal(modalId);
        window.location.href = '?delete_bid=' + bidId;
    }
}