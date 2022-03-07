const mysql = require('mysql');

const database = mysql.createPool({
    host: 'whisperwind.coinaqrs.com',
    user: 'coinaqrs',
    password: 'abcd1234!',
    database: 'finalfantasyxivmonsterhunt'
});

module.exports = database;