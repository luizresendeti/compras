const express = require('express');
const requestLogger = require('./middlewares/requestLogger');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');
const healthController = require('./controllers/healthController');
const docsController = require('./controllers/docsController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');

const app = express();

app.use(express.json());
app.use(requestLogger);

// Cada controller registra suas próprias rotas e verbos
app.use(healthController);
app.use(docsController);
app.use(authController);
app.use(productController);
app.use(purchaseController);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
