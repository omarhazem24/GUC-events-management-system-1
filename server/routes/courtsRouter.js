import { Router } from "express";
import { getAllCourts, getCourtsByType, getByCourtId, createCourt, bookCourt, deleteCourt } from "../controllers/courtsController.js";
const router = Router();

router.get('/', getAllCourts);
router.get('/type/:type', getCourtsByType);
router.get('/:id', getByCourtId);
router.post('/', createCourt);
router.patch('/:id/book', bookCourt);
router.delete('/:id',deleteCourt);

export default router;