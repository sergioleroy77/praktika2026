const { Telegraf } = require('telegraf');


const token = '8669867051:AAHGu8p9dSmCHKfhZz13rjbXdYt1uzGjXAI';

const bot = new Telegraf(token, {
    telegram: {
        apiRoot: 'https://api.telegram.org',
        agent: new (require('https').Agent)({ family: 4 })
    }
});

bot.start((ctx) => {
    ctx.reply('Привет, октагон!');
});


bot.help((ctx) => {
    ctx.reply(
        '📋 Список доступных команд:\n\n' +
        '/help - показать этот список команд\n' +
        '/site - получить ссылку на сайт Октагона\n' +
        '/creator - узнать имя создателя бота'
    );
});


bot.command('site', (ctx) => {
    ctx.reply('🌐 Официальный сайт Октагона: https://octagon.ru');
});


bot.command('creator', (ctx) => {
    ctx.reply('👨‍💻 Создатель бота: Сергей');
});


bot.launch()
    .then(() => {
        console.log('✅ Бот успешно запущен!');
        console.log('📱 Доступные команды: /help, /site, /creator');
    })
    .catch((err) => {
        console.error('❌ Ошибка запуска:', err);
    });

// Остановка бота
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));