const express = require('express');
const app = express();

app.get('/', (req, res) => {
    res.send('<h1>Привет, Октагон!</h1>');
});

app.get('/static', (req, res) => {
    res.json({
        header: "Hello",
        body: "Octagon NodeJS Test"
    });
});

app.get('/dynamic', (req, res) => {
    const a = req.query.a;
    const b = req.query.b;
    const c = req.query.c;

    if (a === undefined || b === undefined || c === undefined) {
        return res.json({ header: "Error" });
    }

    const numA = Number(a);
    const numB = Number(b);
    const numC = Number(c);

    if (isNaN(numA) || isNaN(numB) || isNaN(numC)) {
        return res.json({ header: "Error" });
    }

        const result = (numA * numB * numC) / 3;


    res.json({
        header: "Calculated",
        body: result.toString()
    });
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});