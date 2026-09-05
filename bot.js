const { Telegraf } = require('telegraf');
const { CronJob } = require('cron');
const db = require('./db');

const token = '8669867051:AAHGu8p9dSmCHKfhZz13rjbXdYt1uzGjXAI';

const bot = new Telegraf(token);


bot.use(async (ctx, next) => {
    if (ctx.from && ctx.from.id) {
        try {
            await db.updateUserLastMessage(ctx.from.id);
        } catch (err) {
            console.error('Ошибка обновления пользователя:', err);
        }
    }
    await next();
});

bot.start((ctx) => {
    ctx.reply('Привет! Я бот, который запоминает, когда вы пишете мне.');
});

bot.help((ctx) => {
    ctx.reply(
        '📋 Список команд:\n\n' +
        '/help - этот список\n' +
        '/site - сайт Октагона\n' +
        '/creator - создатель\n' +
        '/randomItem - случайный предмет\n' +
        '/deleteItem ID - удалить предмет\n' +
        '/getItemByID ID - найти предмет\n\n' +
        '❗ !qr текст - QR-код\n' +
        '❗ !webscr адрес - скриншот'
    );
});

bot.command('site', (ctx) => {
    ctx.reply('🌐 https://octagon.ru');
});

bot.command('creator', (ctx) => {
    ctx.reply('👨‍💻 Сергей Лерой (sergioleroy77)');
});

bot.command('randomItem', async (ctx) => {
    try {
        const item = await db.getRandomItem();
        if (!item) {
            return ctx.reply('📭 В базе нет предметов.');
        }
        ctx.reply(`🎲 Случайный предмет:\n(${item.id}) - ${item.name}: ${item.desc}`);
    } catch (err) {
        console.error('Ошибка randomItem:', err);
        ctx.reply('❌ Ошибка при получении предмета');
    }
});

bot.command('deleteItem', async (ctx) => {
    const parts = ctx.message.text.split(' ');
    if (parts.length < 2) {
        return ctx.reply('❌ Укажите ID. Пример: /deleteItem 5');
    }
    const id = parseInt(parts[1]);
    if (isNaN(id)) {
        return ctx.reply('❌ ID должен быть числом.');
    }

    try {
        const checkSql = 'SELECT * FROM Items WHERE id = ?';
        const [rows] = await db.connection.promise().query(checkSql, [id]);
        
        if (rows.length === 0) {
            return ctx.reply(`❌ Предмет с ID ${id} не найден.`);
        }

        const deleteSql = 'DELETE FROM Items WHERE id = ?';
        await db.connection.promise().query(deleteSql, [id]);
        ctx.reply(`✅ Предмет (${id}) - ${rows[0].name} удалён!`);
    } catch (err) {
        console.error('Ошибка deleteItem:', err);
        ctx.reply('❌ Ошибка при удалении');
    }
});

bot.command('getItemByID', async (ctx) => {
    const parts = ctx.message.text.split(' ');
    if (parts.length < 2) {
        return ctx.reply('❌ Укажите ID. Пример: /getItemByID 5');
    }
    const id = parseInt(parts[1]);
    if (isNaN(id)) {
        return ctx.reply('❌ ID должен быть числом.');
    }

    try {
        const sql = 'SELECT * FROM Items WHERE id = ?';
        const [results] = await db.connection.promise().query(sql, [id]);
        
        if (results.length === 0) {
            return ctx.reply(`❌ Предмет с ID ${id} не найден.`);
        }
        const item = results[0];
        ctx.reply(`📦 Найден предмет:\n(${item.id}) - ${item.name}: ${item.desc}`);
    } catch (err) {
        console.error('Ошибка getItemByID:', err);
        ctx.reply('❌ Ошибка при поиске');
    }
});

bot.on('text', async (ctx) => {
    const text = ctx.message.text;

    if (text.startsWith('!qr')) {
        const data = text.substring(3).trim();
        if (!data) {
            return ctx.reply('❌ Введите текст или ссылку.\nПример: !qr https://octagon.ru');
        }
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data)}`;
        return ctx.replyWithMarkdown(`✏️ QR-код для: *${data}*\n[📷](${qrUrl})`);
    }

    if (text.startsWith('!webscr')) {
        let url = text.substring(7).trim();
        if (!url) {
            return ctx.reply('❌ Введите адрес сайта.\nПример: !webscr https://octagon.ru');
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        const screenshotUrl = `https://api.letsvalidate.com/v1/thumbs/?url=${encodeURIComponent(url)}&width=1280&height=720`;
        return ctx.replyWithMarkdown(`📷 Скриншот: *${url}*\n[🖼️](${screenshotUrl})`);
    }
});

const job = new CronJob(
    '0 13 * * *',
    async function() {
        console.log('🔄 Проверка неактивных пользователей...');
        try {
            const inactiveUsers = await db.getInactiveUsers();
            console.log(`📊 Найдено неактивных пользователей: ${inactiveUsers.length}`);

            for (const user of inactiveUsers) {
                try {
                    const item = await db.getRandomItem();
                    if (item) {
                        const message = `🎲 Привет! Ты не писал мне больше 2х дней. Вот случайный предмет:\n(${item.id}) - ${item.name}: ${item.desc}`;
                        await bot.telegram.sendMessage(user.id, message);
                        console.log(`✅ Отправлено сообщение пользователю ${user.id}`);
                    }
                } catch (err) {
                    console.error(`❌ Ошибка отправки пользователю ${user.id}:`, err.message);
                }
            }
        } catch (err) {
            console.error('❌ Ошибка выполнения таймера:', err);
        }
    },
    null,
    true,
    'Europe/Moscow'
);

console.log('⏰ Таймер запущен: ежедневно в 13:00 по МСК');

bot.launch()
    .then(() => {
        console.log('✅ Бот успешно запущен!');
        console.log('📱 Команды: /help, !qr, !webscr');
    })
    .catch((err) => {
        console.error('❌ Ошибка запуска:', err);
    });

process.once('SIGINT', () => {
    db.connection.end(() => {
        console.log('👋 Бот остановлен');
        bot.stop('SIGINT');
    });
});
process.once('SIGTERM', () => {
    db.connection.end(() => {
        console.log('👋 Бот остановлен');
        bot.stop('SIGTERM');
    });
});