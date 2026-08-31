// 1. Подключаем модуль mysql2
const mysql = require('mysql2');

// 2. Создаем подключение к базе данных
const connection = mysql.createConnection({
    host: 'localhost',      // Адрес сервера MySQL (оставляем localhost)
    user: 'root',           // Имя пользователя (по умолчанию 'root')
    password: '',           // Пароль (если не меняли, оставляем пустым)
    database: 'ChatBotTests' // Имя вашей базы данных
});

// 3. Проверяем подключение
connection.connect((err) => {
    if (err) {
        // Если ошибка - выводим в консоль
        console.error('Ошибка подключения к БД:', err.message);
        return;
    }
    // Если всё хорошо - выводим сообщение
    console.log('Успешное подключение к БД ChatBotTests');
});

// 4. Экспортируем подключение, чтобы использовать в других файлах
module.exports = connection;