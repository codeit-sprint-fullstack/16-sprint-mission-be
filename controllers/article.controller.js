import { AppError } from '../errors/customError.js';
import * as articleService from '../services/article.service.js';

// 게시글 등록
export const createArticle = async (req, res, next) => {
    try {
        console.log('payload : ', req.body);

        const { title, content, imageUrl } = req.body;

        if (!title || !content) {
            throw new AppError("제목이랑 내용은 필수로 입력해주십시오", 400);
        }

        const article = await articleService.createArticle({
            title,
            content,
            imageUrl: imageUrl || null
        });

        res.status(201).json(article);
    } catch (error) {
        next(error);
    }
};

// 1개 조회
export const loadOneArticle = async (req, res, next) => {
    try {
        const { id } = req.params;
        const article = await articleService.getArticleById(id);

        if (!article) {
            throw new AppError("존재하지 않는 게시글입니다.", 404);
        }

        return res.json(article);
    } catch (error) {
        next(error);
    }
};

// 여러 개 조회 (목록)
export const loadArticleList = async (req, res, next) => {
    try {
        const { page, pageSize, orderBy, keyword } = req.query;

        const result = await articleService.getArticleList({
            page,
            pageSize,
            orderBy,
            keyword,
        });

        return res.json(result);
    } catch (error) {
        next(error);
    }
};

// 게시글 수정
export const editArticle = async (req, res, next) => {
    try {
        const { id } = req.params;
        const article = await articleService.editArticle(id, req.body);

        return res.json(article);
    } catch (error) {
        next(error);
    }
};

// 게시글 삭제
export const removeArticle = async (req, res, next) => {
    try {
        const { id } = req.params;
        const article = await articleService.deleteArticle(id);

        return res.json(article);
    } catch (error) {
        next(error);
    }
};

