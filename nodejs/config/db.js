const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: "localhost",
    port: "3307",
    user: "root",
    password: "",
    database: "ibuy_schema"
});
pool.getConnection(err =>{
    if (err) {
        throw err;
    } else {
        console.log("db connected");
    }
});

module.exports = pool;
