const express = require('express');
const router = express.Router();
const connection = require('../config/db');
const bcrypt = require('bcrypt');

router.post('/login', async (request, response) => {
  try {
    const email = request.body.email || '';
    const password = request.body.password || '';

    // Use promise-based query with mysql2/promise
    const [results] = await connection.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (results.length === 0) {
      return response.json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const user = results[0];

    // Check if user is an Admin
    if (user.role !== 'Admin') {
      return response.json({
        success: false,
        error: 'Access denied. Admin access required.'
      });
    }

    // Convert PHP bcrypt hash ($2y$) to Node.js bcrypt hash ($2b$)
    const nodeHash = user.password.replace('$2y$', '$2b$');
    
    let isPasswordValid = false;
    try {
      isPasswordValid = await bcrypt.compare(password, nodeHash);
    } catch (bcryptError) {
      console.error('Bcrypt comparison error:', bcryptError);
      return response.json({
        success: false,
        error: 'Server error during password verification'
      });
    }

    if (isPasswordValid) {
      request.session.user = {
        email: user.email,
        name: user.name,
        id: user.user_id,
        role: user.role || 'admin'
      };

      response.json({
        success: true,
        redirect: '/adminOverview.html'
      });
    } else {
      response.json({
        success: false,
        error: 'Invalid email or password'
      });
    }

  } catch (error) {
    console.error('Login error:', error);
    response.json({
      success: false,
      error: 'Server error: ' + error.message
    });
  }
});

router.get('/session', (request, response) => {
  response.json({
    isAuthenticated: !!request.session.user,
    user: request.session.user || null,
    sessionID: request.sessionID
  });
});

module.exports = router;