const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../../swagger.json');

const router = Router();

// GET /docs - interface Swagger UI
router.use('/docs', swaggerUi.serve);
router.get('/docs', swaggerUi.setup(swaggerDocument));

// GET /docs.json - especificação OpenAPI crua
router.get('/docs.json', (req, res) => res.json(swaggerDocument));

module.exports = router;
