import express from 'express';

import {
    createArticle,
    loadArticleList,
    loadOneArticle,
    editArticle,
    removeArticle,
    addLike,
    removeLike,
} from '../controllers/article.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.get('/:id', loadOneArticle);
router.get('/', loadArticleList);


router.post('/', authenticate, createArticle);
router.patch('/:id', authenticate, editArticle);
router.delete('/:id', authenticate, removeArticle);
router.post('/:id/like', authenticate, addLike);
router.delete('/:id/like', authenticate, removeLike);

export default router;