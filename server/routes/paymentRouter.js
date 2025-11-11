import Router from 'express';
import {
  createPaymentInvoice,
  getPaymentInvoicesByVendor,
  updatePaymentInvoiceStatus,
  deletePaymentInvoice,
} from '../controllers/paymentController.js';


const router = Router();

router.post('/', createPaymentInvoice);
router.get('/:id', getPaymentInvoicesByVendor);
router.put('/:name/:vendor_id', updatePaymentInvoiceStatus);
router.delete('/:id', deletePaymentInvoice);

export default router;