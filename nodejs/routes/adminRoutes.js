const express = require('express');
const router = express.Router();
const connection = require('../config/db');

// Get total users count
router.get('/users/count', async (request, response) => {
  try {
    const [results] = await connection.execute('SELECT COUNT(*) as count FROM users');
    response.json({ count: results[0].count });
  } catch (error) {
    console.error('Error fetching user count:', error);
    response.status(500).json({ error: 'Failed to fetch user count' });
  }
});

// Get all users with bid/swap request flags
router.get('/users', async (request, response) => {
  try {
    // Check if status column exists, if not select without it
    let [users] = await connection.execute(`
      SELECT user_id, name, email, role, COALESCE(status, 'Active') as status
      FROM users
    `);
    
    // If the above fails (column doesn't exist), try without status
    if (!users) {
      [users] = await connection.execute(`
        SELECT user_id, name, email, role
        FROM users
      `);
    }
    
    // Add bid/swap request flags and default status for each user
    for (let user of users) {
      // Set default status if not present
      if (!user.status) {
        user.status = 'Active';
      }
      
      // Check for bid requests
      const [bidResults] = await connection.execute(
        'SELECT COUNT(*) as count FROM bids WHERE user_id = ?',
        [user.user_id]
      );
      user.hasBidRequest = bidResults[0].count > 0;
      
      // Check for swap requests
      const [swapResults] = await connection.execute(`
        SELECT COUNT(*) as count
        FROM swap_requests sr
        JOIN items i ON sr.offered_item_id = i.item_id
        WHERE i.user_id = ?
      `, [user.user_id]);
      user.hasSwapRequest = swapResults[0].count > 0;
    }
    
    response.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    // If error is due to missing status column, try again without it
    if (error.message.includes('status')) {
      try {
        const [users] = await connection.execute(`
          SELECT user_id, name, email, role
          FROM users
        `);
        for (let user of users) {
          user.status = 'Active';
          const [bidResults] = await connection.execute(
            'SELECT COUNT(*) as count FROM bids WHERE user_id = ?',
            [user.user_id]
          );
          user.hasBidRequest = bidResults[0].count > 0;
          const [swapResults] = await connection.execute(`
            SELECT COUNT(*) as count
            FROM swap_requests sr
            JOIN items i ON sr.offered_item_id = i.item_id
            WHERE i.user_id = ?
          `, [user.user_id]);
          user.hasSwapRequest = swapResults[0].count > 0;
        }
        response.json(users);
        return;
      } catch (retryError) {
        console.error('Retry error:', retryError);
      }
    }
    response.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user details by ID
router.get('/users/:id', async (request, response) => {
  try {
    const userId = request.params.id;
    const [results] = await connection.execute(
      'SELECT * FROM users WHERE user_id = ?',
      [userId]
    );
    
    if (results.length === 0) {
      return response.status(404).json({ error: 'User not found' });
    }
    
    response.json(results[0]);
  } catch (error) {
    console.error('Error fetching user details:', error);
    response.status(500).json({ error: 'Failed to fetch user details' });
  }
});

// Update user status
router.put('/users/:id/status', async (request, response) => {
  try {
    const userId = request.params.id;
    const { status } = request.body;
    
    if (!status) {
      return response.status(400).json({ success: false, error: 'Status is required' });
    }
    
    // Check if status column exists, if not, add it
    try {
      const [columns] = await connection.execute("SHOW COLUMNS FROM users LIKE 'status'");
      if (columns.length === 0) {
        await connection.execute(
          "ALTER TABLE users ADD COLUMN status ENUM('Pending', 'Active', 'Suspended') DEFAULT 'Active'"
        );
      }
    } catch (alterError) {
      console.error('Error checking/adding status column:', alterError);
    }
    
    // Update user status
    await connection.execute(
      'UPDATE users SET status = ? WHERE user_id = ?',
      [status, userId]
    );
    
    response.json({ success: true });
  } catch (error) {
    console.error('Error updating user status:', error);
    response.status(500).json({ success: false, error: 'Failed to update user status' });
  }
});

// Delete user
router.delete('/users/:id', async (request, response) => {
  try {
    const userId = request.params.id;
    await connection.execute('DELETE FROM users WHERE user_id = ?', [userId]);
    response.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    response.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get total items count
router.get('/items/count', async (request, response) => {
  try {
    const [results] = await connection.execute('SELECT COUNT(*) as count FROM items');
    response.json({ count: results[0].count });
  } catch (error) {
    console.error('Error fetching item count:', error);
    response.status(500).json({ error: 'Failed to fetch item count' });
  }
});

// Get all items with owner information
router.get('/items', async (request, response) => {
  try {
    const [results] = await connection.execute(`
      SELECT
        i.item_id,
        i.title,
        i.description,
        i.category,
        i.\`condition\`,
        i.status,
        i.type,
        i.estimated_value,
        i.auction_start_price,
        i.auction_duration,
        i.date_posted,
        u.name AS owner_name
      FROM items i
      JOIN users u ON i.user_id = u.user_id
      ORDER BY i.date_posted DESC
    `);
    response.json(results);
  } catch (error) {
    console.error('Error fetching items:', error);
    response.status(500).json({ error: 'Failed to fetch items' });
  }
});

// Delete item
router.delete('/items/:id', async (request, response) => {
  try {
    const itemId = request.params.id;
    await connection.execute('DELETE FROM items WHERE item_id = ?', [itemId]);
    response.json({ success: true });
  } catch (error) {
    console.error('Error deleting item:', error);
    response.status(500).json({ success: false, error: 'Failed to delete item' });
  }
});

// Get all swap requests
router.get('/swaps', async (request, response) => {
  try {
    const status = request.query.status;
    
    let query = `
      SELECT
        sr.swap_id,
        u.name AS owner_name,
        oi.title as offered_item,
        ri.title as requested_item,
        sr.requested_item_id,
        sr.status,
        sr.date_requested,
        sr.created_at
      FROM swap_requests sr
      JOIN users u ON sr.user_id = u.user_id
      LEFT JOIN items oi ON sr.offered_item_id = oi.item_id
      LEFT JOIN items ri ON sr.requested_item_id = ri.item_id
    `;
    
    const params = [];
    if (status && status !== 'all') {
      // Convert lowercase status to proper case to match enum
      const statusMap = {
        'pending': 'Pending',
        'accepted': 'Accepted',
        'rejected': 'Rejected',
        'completed': 'Completed'
      };
      const properStatus = statusMap[status.toLowerCase()] || status;
      query += ` WHERE sr.status = ?`;
      params.push(properStatus);
    }
    
    query += ` GROUP BY sr.swap_id ORDER BY sr.created_at DESC`;
    
    const [results] = await connection.execute(query, params);
    response.json(results);
  } catch (error) {
    console.error('Error fetching swaps:', error);
    console.error('Error stack:', error.stack);
    response.status(500).json({ error: 'Failed to fetch swaps', details: error.message });
  }
});

// Update swap status
router.put('/swaps/:id/status', async (request, response) => {
  try {
    const swapId = request.params.id;
    const { status } = request.body;
    
    if (!status) {
      return response.status(400).json({ success: false, error: 'Status is required' });
    }
    
    await connection.execute(
      'UPDATE swap_requests SET status = ? WHERE swap_id = ?',
      [status, swapId]
    );
    
    response.json({ success: true });
  } catch (error) {
    console.error('Error updating swap status:', error);
    response.status(500).json({ success: false, error: 'Failed to update swap status' });
  }
});

// Delete swap
router.delete('/swaps/:id', async (request, response) => {
  try {
    const swapId = request.params.id;
    await connection.execute('DELETE FROM swap_requests WHERE swap_id = ?', [swapId]);
    response.json({ success: true });
  } catch (error) {
    console.error('Error deleting swap:', error);
    response.status(500).json({ success: false, error: 'Failed to delete swap' });
  }
});

// Get all bids
router.get('/bids', async (request, response) => {
  try {
    const status = request.query.status;
    
    let query = `
      SELECT 
        b.bid_id,
        i.item_id, 
        i.title AS item_name, 
        u.name AS owner_name,
        i.category, 
        i.auction_start_price AS starting_price,
        (SELECT MAX(b2.bid_amount) FROM bids b2 WHERE b2.item_id = b.item_id) AS highest_bid, 
        (SELECT COUNT(*) FROM bids b3 WHERE b3.item_id = b.item_id) AS total_bids,
        b.status, 
        i.updated_at as end_date,
        b.created_at
      FROM bids b
      LEFT JOIN items i ON b.item_id = i.item_id
      LEFT JOIN users u ON i.user_id = u.user_id
    `;
    
    const params = [];
    if (status && status !== 'all') {
      // Convert lowercase status to proper case to match enum
      const statusMap = {
        'pending': 'Pending',
        'accepted': 'Accepted',
        'rejected': 'Rejected',
        'completed': 'Completed'
      };
      const properStatus = statusMap[status.toLowerCase()] || status;
      query += ` WHERE b.status = ?`;
      params.push(properStatus);
    }
    
    query += ` ORDER BY b.created_at DESC`;
    
    const [results] = await connection.execute(query, params);
    response.json(results);
  } catch (error) {
    console.error('Error fetching bids:', error);
    console.error('Error stack:', error.stack);
    response.status(500).json({ error: 'Failed to fetch bids', details: error.message });
  }
});

// Update bid status
router.put('/bids/:id/status', async (request, response) => {
  try {
    const bidId = request.params.id;
    const { status } = request.body;
    
    if (!status) {
      return response.status(400).json({ success: false, error: 'Status is required' });
    }
    
    await connection.execute(
      'UPDATE bids SET status = ? WHERE bid_id = ?',
      [status, bidId]
    );
    
    response.json({ success: true });
  } catch (error) {
    console.error('Error updating bid status:', error);
    response.status(500).json({ success: false, error: 'Failed to update bid status' });
  }
});

// Delete bid
router.delete('/bids/:id', async (request, response) => {
  try {
    const bidId = request.params.id;
    await connection.execute('DELETE FROM bids WHERE bid_id = ?', [bidId]);
    response.json({ success: true });
  } catch (error) {
    console.error('Error deleting bid:', error);
    response.status(500).json({ success: false, error: 'Failed to delete bid' });
  }
});

module.exports = router;

