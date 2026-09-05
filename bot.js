const { Telegraf } = require('telegraf');
const db = require('./db'); 

const token = '8669867051:AAHGu8p9dSmCHKfhZz13rjbXdYt1uzGjXAI';

cconst bot = new Telegraf(token);


bot.start((ctx) => {
    ctx.reply('Привет, октагон! Я бот для работы с БД.');
});


bot.help((ctx) => {
    ctx.reply(
        '📋 Список доступных команд:\n\n' +
        '/help - показать этот список\n' +
        '/site - ссылка на сайт Октагона\n' +
        '/creator - имя создателя\n' +
        '/randomItem - получить случайный предмет из БД\n' +
        '/deleteItem ID - удалить предмет по ID\n' +
        '/getItemByID ID - получить предмет по ID'
    );
});


bot.command('site', (ctx) => {
    ctx.reply('🌐 Официальный сайт Октагона: https://octagon.ru');
});

 
bot.command('creator', (ctx) => {
    ctx.reply('👨‍💻 Создатель бота: Сергей Лерой (sergioleroy77)');
});


bot.command('randomItem', (ctx) => {
    const sql = 'SELECT * FROM Items ORDER BY RAND() LIMIT 1';
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Ошибка БД:', err);
            return ctx.reply('❌ Ошибка при получении случайного предмета');
        }

        if (results.length === 0) {
            return ctx.reply('📭 В базе данных нет предметов. Добавьте их через /addItem');
        }

        const item = results[0];
        const message = `(${item.id}) - ${item.name}: ${item.desc}`;
        ctx.reply(`🎲 Случайный предмет:\n${message}`);
    });
});


bot.command('deleteItem', (ctx) => {
    const parts = ctx.message.text.split(' ');
    if (parts.length < 2) {
        return ctx.reply('❌ Укажите ID для удаления. Пример: /deleteItem 5');
    }

    const id = parseInt(parts[1]);
    if (isNaN(id)) {
        return ctx.reply('❌ ID должен быть числом. Пример: /deleteItem 5');
    }

    const checkSql = 'SELECT * FROM Items WHERE id = ?';
    db.query(checkSql, [id], (err, rows) => {
        if (err) {
            console.error('Ошибка БД:', err);
            return ctx.reply('❌ Ошибка при проверке предмета');
        }

        if (rows.length === 0) {
            return ctx.reply(`❌ Предмет с ID ${id} не найден. Проверьте ID.`);
        }

        const deleteSql = 'DELETE FROM Items WHERE id = ?';
        db.query(deleteSql, [id], (err) => {
            if (err) {
                console.error('Ошибка БД:', err);
                return ctx.reply('❌ Ошибка при удалении предмета');
            }

            ctx.reply(`✅ Предмет (${id}) - ${rows[0].name} успешно удалён!`);
        });
    });
});

bot.command('getItemByID', (ctx) => {
    // Получаем ID из текста команды
    const parts = ctx.message.text.split(' ');
    if (parts.length < 2) {
        return ctx.reply('❌ Укажите ID для поиска. Пример: /getItemByID 5');
    }

    const id = parseInt(parts[1]);
    if (isNaN(id)) {
        return ctx.reply('❌ ID должен быть числом. Пример: /getItemByID 5');
    }

    const sql = 'SELECT * FROM Items WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Ошибка БД:', err);
            return ctx.reply('❌ Ошибка при поиске предмета');
        }

        if (results.length === 0) {
            return ctx.reply(`❌ Предмет с ID ${id} не найден.`);
        }

        const item = results[0];
        const message = `(${item.id}) - ${item.name}: ${item.desc}`;
        ctx.reply(`📦 Найден предмет:\n${message}`);
    });
});

// 
bot.launch()
    .then(() => {
        console.log('✅ Бот успешно запущен!');
        console.log('📱 Доступные команды:');
        console.log('  /help - список команд');
        console.log('  /randomItem - случайный предмет');
        console.log('  /deleteItem ID - удалить предмет');
        console.log('  /getItemByID ID - найти предмет');
    })
    .catch((err) => {
        console.error('❌ Ошибка запуска:', err);
    });

process.once('SIGINT', () => {
    db.end(() => {
        console.log('👋 Бот остановлен, соединение с БД закрыто');
        bot.stop('SIGINT');
    });
});
process.once('SIGTERM', () => {
    db.end(() => {
        console.log('👋 Бот остановлен, соединение с БД закрыто');
        bot.stop('SIGTERM');
    });
});