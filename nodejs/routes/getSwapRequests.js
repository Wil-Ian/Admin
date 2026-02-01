const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", (request, response) => {
    let status = request.query.status;
    let view = request.query.view;
  
    let query = `SELECT
    sr.swap_id,
	u.name AS owner_name,
	oi.title as offered_item,
    ri.title as requested_item,
	sr.requested_item_id,
	sr.status,
    sr.date_requested,
    sr.created_at,
    sr.updated_at
FROM swap_requests sr
JOIN users u ON sr.user_id = u.user_id
LEFT JOIN items oi ON sr.offered_item_id = oi.item_id
LEFT JOIN items ri ON sr.requested_item_id = ri.item_id
`;

    // status specification
    if (status && status !== 'all') {
        query += ` WHERE sr.status = ?`;
    }

    query += ` GROUP BY sr.swap_id`;

    db.query(query, [status], (err, result) => {
        if(err) throw err;

        switch(view) {
            case 'html':
                response.render(
                    'bidandswap',
                    {
                        status: status,
                        swapRequests: result
                    }
                );
                break;
            case 'json':
                response.json(result);
                break;
            default:
                response.redirect('error400.html');
                break;
        }
    });
});

// updatye
router.post("/update-status", (request, response) => {
    const { swap_id, new_status } = request.body;

    const query = `UPDATE swap_requests SET status = ?, 
    updated_at = NOW() WHERE swap_id = ?`;

    db.query(query, [new_status, swap_id], (err) => {
        if(err) throw err;

        response.json({
            success: true,
            message: "Status updated!",
            swap_id: swap_id,
            new_status: new_status
        });
    });
});

// delete
router.delete("/:id", (request, response) => {
    const swap_id = request.params.id;

    const query = "DELETE FROM swap_requests WHERE swap_id = ?";

    db.query(query, [swap_id], (err) => {
        if(err) throw err;

        response.json({
            success: true,
            message: "Swap request deleted.",
            swap_id: swap_id
        });
    });
});

module.exports = router;
