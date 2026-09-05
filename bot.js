const { Telegraf } = require('telegraf');
const db = require('./db'); 

const token = '8669867051:AAHGu8p9dSmCHKfhZz13rjbXdYt1uzGjXAI';

const bot = new Telegraf(token);


bot.start((ctx) => {
    ctx.reply('Привет, октагон! Я бот для работы с БД и генерации QR/скриншотов.');
});

bot.help((ctx) => {
    ctx.reply(
        '📋 Список доступных команд:\n\n' +
        '/help - показать этот список\n' +
        '/site - ссылка на сайт Октагона\n' +
        '/creator - имя создателя\n' +
        '/randomItem - случайный предмет из БД\n' +
        '/deleteItem ID - удалить предмет\n' +
        '/getItemByID ID - найти предмет\n\n' +
        '❗ Команды с восклицательным знаком (!) работают без слеша:\n' +
        '!qr текст/ссылка - сгенерировать QR-код\n' +
        '!webscr адрес_сайта - сделать скриншот сайта'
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
            return ctx.reply('📭 В базе данных нет предметов.');
        }
        const item = results[0];
        ctx.reply(`🎲 Случайный предмет:\n(${item.id}) - ${item.name}: ${item.desc}`);
    });
});

bot.command('deleteItem', (ctx) => {
    const parts = ctx.message.text.split(' ');
    if (parts.length < 2) {
        return ctx.reply('❌ Укажите ID. Пример: /deleteItem 5');
    }
    const id = parseInt(parts[1]);
    if (isNaN(id)) {
        return ctx.reply('❌ ID должен быть числом.');
    }

    const checkSql = 'SELECT * FROM Items WHERE id = ?';
    db.query(checkSql, [id], (err, rows) => {
        if (err) {
            console.error('Ошибка БД:', err);
            return ctx.reply('❌ Ошибка при проверке предмета');
        }
        if (rows.length === 0) {
            return ctx.reply(`❌ Предмет с ID ${id} не найден.`);
        }

        const deleteSql = 'DELETE FROM Items WHERE id = ?';
        db.query(deleteSql, [id], (err) => {
            if (err) {
                console.error('Ошибка БД:', err);
                return ctx.reply('❌ Ошибка при удалении');
            }
            ctx.reply(`✅ Предмет (${id}) - ${rows[0].name} удалён!`);
        });
    });
});

bot.command('getItemByID', (ctx) => {
    const parts = ctx.message.text.split(' ');
    if (parts.length < 2) {
        return ctx.reply('❌ Укажите ID. Пример: /getItemByID 5');
    }
    const id = parseInt(parts[1]);
    if (isNaN(id)) {
        return ctx.reply('❌ ID должен быть числом.');
    }

    const sql = 'SELECT * FROM Items WHERE id = ?';
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Ошибка БД:', err);
            return ctx.reply('❌ Ошибка при поиске');
        }
        if (results.length === 0) {
            return ctx.reply(`❌ Предмет с ID ${id} не найден.`);
        }
        const item = results[0];
        ctx.reply(`📦 Найден предмет:\n(${item.id}) - ${item.name}: ${item.desc}`);
    });
});

bot.on('text', (ctx) => {
    const text = ctx.message.text;

    if (text.startsWith('!qr')) {
        const data = text.substring(3).trim();
        if (!data) {
            return ctx.reply('❌ Введите текст или ссылку для QR-кода.\nПример: !qr https://octagon.ru');
        }
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data)}`;
        return ctx.replyWithMarkdown(`✏️ QR-код для: *${data}*\n[📷](${qrUrl})`);
    }

    if (text.startsWith('!webscr')) {
        let url = text.substring(7).trim();
        if (!url) {
            return ctx.reply('❌ Введите адрес сайта для скриншота.\nПример: !webscr https://octagon.ru');
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        const screenshotUrl = `https://api.letsvalidate.com/v1/thumbs/?url=${encodeURIComponent(url)}&width=1280&height=720`;
        return ctx.replyWithMarkdown(`📷 Скриншот сайта: *${url}*\n[🖼️](${screenshotUrl})`);
    }
});

bot.launch()
    .then(() => {
        console.log('✅ Бот успешно запущен!');
        console.log('📱 Доступные команды:');
        console.log('  /help - список команд');
        console.log('  !qr текст - сгенерировать QR-код');
        console.log('  !webscr адрес - скриншот сайта');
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