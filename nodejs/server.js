const express = require("express");
const colors = require("colors");
const connection = require("./config/db");
const session = require("express-session");
const cors = require("cors");
const path = require("path");

const app = express();

// sessions
app.use(session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 60000 * 60,
        httpOnly: true,
        path: '/',
        secure: false
    }
}));

// cors confnig
app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve this first before protected routes
app.get('/admin_login.html', (request, response) => {
    response.sendFile(path.join(__dirname, 'public', 'admin_login.html'));
});

// authentication middleware
function authMiddleware(request, response, next) {
    console.log('Session ID:', request.session.id);
    console.log('User:', request.session.user);
    if (request.session.user) {
        console.log('Access granted');
        return next();
    } else {
        console.log('Access denied, redirecting to login');
        return response.redirect('/admin_login.html');
    }
}

// protected HTML routes
app.get("/adminOverview.html", authMiddleware, (request, response,) => {
    response.sendFile(path.join(__dirname, 'public', 'adminOverview.html'));
});

app.get("/bidswap.html", authMiddleware, (request, response,) => {
    response.sendFile(path.join(__dirname, 'public', 'bidswap.html'));
});

app.get("/itemManagement.html", authMiddleware, (request, response,) => {
    response.sendFile(path.join(__dirname, 'public', 'itemManagement.html'));
});

app.get("/userManagement.html", authMiddleware, (request, response,) => {
    response.sendFile(path.join(__dirname, 'public', 'userManagement.html'));
});

// logout
app.get("/logout", (request, response) => {
    console.log("Logging out user:", request.session.user);
    request.session.destroy((err) => {
        if (err) {
            console.error("Error destroying session:", err);
            return response.status(500).send("Logout failed");
        }
        console.log("Session destroyed, redirecting to login");
        response.redirect('/admin_login.html');
    });
});

// root
app.get('/', (response) => {
    response.redirect('/admin_login.html');
});

// API 
const loginRoutes = require('./routes/loginRoutes');
app.use('/', loginRoutes);

const getSrRoutes = require('./routes/getSwapRequests');
app.use('/getSwap', getSrRoutes);

const getBidRoutes = require('./routes/getBids');
app.use('/getBid', getBidRoutes);

const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

app.use(express.static('public'));

app.listen(8001, '0.0.0.0', () => {
    console.log("Running on http://localhost:8001".bgMagenta.white);
});