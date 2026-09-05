const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'ChatBotTests'
});

connection.connect((err) => {
    if (err) {
        console.error('❌ Ошибка подключения к БД:', err.message);
        return;
    }
    console.log('✅ Подключено к БД ChatBotTests');
});


function updateUserLastMessage(userId) {
    const sql = `
        INSERT INTO Users (id, lastMessage) 
        VALUES (?, NOW()) 
        ON DUPLICATE KEY UPDATE lastMessage = NOW()
    `;
    return new Promise((resolve, reject) => {
        connection.query(sql, [userId], (err, result) => {
            if (err) reject(err);
            else resolve(result);
        });
    });
}


function getInactiveUsers() {
    const sql = `
        SELECT id, lastMessage 
        FROM Users 
        WHERE lastMessage < DATE_SUB(NOW(), INTERVAL 2 DAY)
    `;
    return new Promise((resolve, reject) => {
        connection.query(sql, (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });
}


function getRandomItem() {
    return new Promise((resolve, reject) => {
        connection.query('SELECT * FROM Items ORDER BY RAND() LIMIT 1', (err, results) => {
            if (err) reject(err);
            else resolve(results[0] || null);
        });
    });
}

module.exports = {
    connection,
    updateUserLastMessage,
    getInactiveUsers,
    getRandomItem
};