const express = require('express');
const db = require('./db'); // Подключаем наш файл db.js

const app = express();
const PORT = 3000;

// Старый маршрут, который был в предыдущих заданиях
app.get('/', (req, res) => {
    res.send('<h1>Привет, Октагон!</h1>');
});

// ---- НОВЫЕ МАРШРУТЫ ДЛЯ РАБОТЫ С БАЗОЙ ДАННЫХ ----

// 1. Получить все записи (GET /getAllItems)
app.get('/getAllItems', (req, res) => {
    const sql = 'SELECT * FROM Items';
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Ошибка сервера' });
        }
        // Возвращаем JSON-массив с объектами
        res.json(results);
    });
});

// 2. Добавить новую запись (POST /addItem?name=TEXT&desc=TEXT2)
app.post('/addItem', (req, res) => {
    const { name, desc } = req.query; // Получаем параметры из строки запроса

    // Проверяем, переданы ли оба параметра
    if (!name || !desc) {
        return res.json(null); // Если нет, возвращаем null
    }

    const sql = 'INSERT INTO Items (name, `desc`) VALUES (?, ?)';
    db.query(sql, [name, desc], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Ошибка сервера' });
        }
        // Возвращаем созданный объект
        res.json({
            id: results.insertId,
            name: name,
            desc: desc
        });
    });
});

// 3. Удалить запись (POST /deleteItem?id=number)
app.post('/deleteItem', (req, res) => {
    const id = parseInt(req.query.id); // Получаем id из строки запроса

    // Проверяем, что id - число
    if (isNaN(id)) {
        return res.json(null);
    }

    // Сначала ищем запись, чтобы вернуть её в ответе
    const selectSql = 'SELECT * FROM Items WHERE id = ?';
    db.query(selectSql, [id], (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Ошибка сервера' });
        }

        // Если запись не найдена, возвращаем пустой объект
        if (rows.length === 0) {
            return res.json({});
        }

        // Если найдена, удаляем её
        const deleteSql = 'DELETE FROM Items WHERE id = ?';
        db.query(deleteSql, [id], (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Ошибка сервера' });
            }
            // Возвращаем удаленный объект
            res.json(rows[0]);
        });
    });
});

// 4. Обновить запись (POST /updateItem?id=number&name=TEXT&desc=TEXT2)
app.post('/updateItem', (req, res) => {
    const id = parseInt(req.query.id);
    const { name, desc } = req.query;

    // Проверяем, что все параметры переданы и id - число
    if (isNaN(id) || !name || !desc) {
        return res.json(null);
    }

    // Сначала ищем запись, которую нужно обновить
    const selectSql = 'SELECT * FROM Items WHERE id = ?';
    db.query(selectSql, [id], (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Ошибка сервера' });
        }

        // Если запись не найдена, возвращаем пустой объект
        if (rows.length === 0) {
            return res.json({});
        }

        // Если найдена, обновляем её
        const updateSql = 'UPDATE Items SET name = ?, `desc` = ? WHERE id = ?';
        db.query(updateSql, [name, desc, id], (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Ошибка сервера' });
            }
            // Возвращаем обновленный объект
            res.json({
                id: id,
                name: name,
                desc: desc
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
const express = require('express');
const db = require('./db'); // если у вас есть MySQL
const TelegramBot = require('node-telegram-bot-api');

const app = express();
const PORT = 3000;

// --- Телеграм бот ---
const token = '8669867051:AAFdRRS6mp0gDHzABc0FW9T8kvdYgLE9e-s';
const bot = new TelegramBot(token, { polling: true });

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Привет, октагон!');
});

// --- Остальные маршруты Express ---
app.get('/', (req, res) => {
    res.send('<h1>Привет, Октагон!</h1>');
});

// ... остальные маршруты (getAllItems, addItem и т.д.)

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});