const { Telegraf } = require('telegraf');


const token = '8669867051:AAFdRRS6mp0gDHzABc0FW9T8kvdYgLE9e-s';


const bot = new Telegraf(token);


bot.start((ctx) => {
    ctx.reply('Привет, октагон!');
});


bot.launch();

console.log('✅ Бот запущен и слушает сообщения...');


process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));