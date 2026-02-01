const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", (request, response) => {
    let status = request.query.status;
    let view = request.query.view;

    let query = `SELECT 
    b.bid_id,
    i.item_id, 
    i.title AS item_name, 
    u.name AS owner_name,
    i.category, 
    i.auction_start_price AS starting_price,
    b.bid_amount AS highest_bid, 
    COUNT(b.item_id) AS total_bids,
    b.status, 
    i.updated_at as end_date
FROM items i 
JOIN users u ON i.user_id = u.user_id 
RIGHT JOIN bids b ON i.item_id = b.item_id
`;

    // bidss specification
    if (status && status !== 'all') {
        query += ` WHERE b.status = ?`;
    }

    query += ` GROUP BY b.bid_id`;

    db.query(query, [status], (err, result) => {
        if (err) throw err;

        switch (view) {
            case 'html':
                response.render(
                    'bidandswap',
                    {
                        status: status,
                        bidListings: result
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
    const { bid_id, new_status } = request.body;

    const query = `UPDATE bids SET status = ?, 
    updated_at = NOW() WHERE bid_id = ?`;

    db.query(query, [new_status, bid_id], (err) => {
        if (err) throw err;

        response.json({
            success: true,
            message: "Status updated!",
            bid_id: bid_id,
            new_status: new_status
        });
    });
});

// delete
router.delete("/:id", (request, response) => {
    const bid_id = request.params.id;

    const query = "DELETE FROM bids WHERE bid_id = ?";

    db.query(query, [bid_id], (err) => {
        if (err) throw err;

        response.json({
            success: true,
            message: "Bid deleted.",
            bid_id: bid_id
        });
    });
});

module.exports = router;
