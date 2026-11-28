import { AppError } from '../errors/customError.js';
import * as productService from '../services/product.service.js'


//상품 등록
export const createProduct = async (req, res, next) => {
    try {
        console.log('payload : ', req.body);

        const { images, tags, price, description, name } = req.body;

        if (!name || price === undefined) {
            throw new AppError("이름과 가격은 필수로 입력해 주십시오", 400);
        }

        const userId = req.user.id;
        const product = await productService.createProduct({

            images,
            name,
            description,
            price,
            tags,


        }, userId);

        res.status(201).json(product);
    } catch (error) {
        next(error);
    }

};
//1개 조회
export const loadOneProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.id || null;
        const product = await productService.getProductById(id, currentUserId);

        console.log("상품 아이디 ", req.params.id);

        if (!product) {
            throw new AppError("존재하지 않는 상품입니다", 404);

        };
        return res.json(product);
    } catch (error) {
        next(error);
    }

};
// 여러 개 조회
export const loadProductList = async (req, res, next) => {
    try {
        const { page, pageSize, orderBy, keyword } = req.query;
        const currentUserId = req.user?.id || null;
        const result = await productService.getProductList({
            page,
            pageSize,
            orderBy,
            keyword,
            currentUserId,
        });
        return res.json(result);
    } catch (error) {
        next(error);
    }
};
//상품 수정
export const editProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await productService.updateProduct(id, req.body);
        return res.json(product);

    } catch (error) {
        next(error);
    }
};
// 상품 삭제
export const removeProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.id || 1;
        const product = await productService.deleteProduct(id, currentUserId);

        console.log("상품 아이디 ", req.params.id);

        if (!product) {
            throw new AppError("존재하지 않는 상품입니다", 404);
        };
        return res.json(product);
    } catch (error) {
        next(error);
    }
};

// 좋아요 등록 (POST /products/:id/favorite)
export const addFavorite = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id || 1;
        const product = await productService.addFavorite(id, userId);

        return res.json(product);
    } catch (error) {
        next(error);
    }
};

// 좋아요 취소 (DELETE /products/:id/favorite)
export const removeFavorite = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id || 1;
        const product = await productService.removeFavorite(id, userId);

        return res.json(product);
    } catch (error) {
        next(error);
    }
};
