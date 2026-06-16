import { Router } from 'express';
import { storeController } from '../controllers/storeController';
import { productController } from '../controllers/productController';
import { ruleController } from '../controllers/ruleController';
import { taskController } from '../controllers/taskController';
import { executionController } from '../controllers/executionController';
import { exceptionController } from '../controllers/exceptionController';

const router = Router();

router.get('/stores', storeController.getAll);
router.post('/stores', storeController.create);
router.get('/stores/:id', storeController.getById);
router.put('/stores/:id', storeController.update);
router.delete('/stores/:id', storeController.delete);

router.get('/products', productController.getAll);
router.post('/products', productController.create);
router.post('/products/import', productController.import);
router.get('/products/:id', productController.getById);
router.put('/products/:id', productController.update);
router.delete('/products/:id', productController.delete);

router.get('/rules', ruleController.getAll);
router.post('/rules', ruleController.create);
router.get('/rules/:id', ruleController.getById);
router.put('/rules/:id', ruleController.update);
router.post('/rules/:id/toggle', ruleController.toggleEnabled);
router.delete('/rules/:id', ruleController.delete);

router.get('/tasks', taskController.getAll);
router.post('/tasks', taskController.create);
router.get('/tasks/:id', taskController.getById);
router.put('/tasks/:id', taskController.update);
router.post('/tasks/:id/toggle', taskController.toggleEnabled);
router.post('/tasks/:id/run', executionController.runTask);
router.delete('/tasks/:id', taskController.delete);

router.get('/executions', executionController.getAll);
router.get('/executions/:id', executionController.getById);
router.get('/executions/:id/exceptions', executionController.getExceptions);

router.get('/exceptions', exceptionController.getAll);
router.get('/exceptions/dashboard/stats', exceptionController.getDashboardStats);
router.put('/exceptions/:id', exceptionController.update);
router.put('/exceptions/batch/update', exceptionController.batchUpdate);
router.get('/exceptions/export', exceptionController.export);

export default router;
