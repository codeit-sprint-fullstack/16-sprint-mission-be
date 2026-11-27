import express from 'express';

import {
    createProduct,
    loadOneProduct,
    loadProductList,
    editProduct,
    removeProduct,
    addFavorite,
    removeFavorite 
} from '../controllers/product.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// 조회 api
router.get('/:id', loadOneProduct);
router.get('/', loadProductList);

router.post('/', authenticate, createProduct);
router.patch('/:id', authenticate, editProduct);
router.delete('/:id', authenticate, removeProduct);
router.post('/:id/favorite', authenticate, addFavorite);
router.delete('/:id/favorite', authenticate, removeFavorite);

export default router;