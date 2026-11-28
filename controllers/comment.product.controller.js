import { AppError } from '../errors/customError.js';
import * as commentService from '../services/comment.product.services.js'

//댓글 등록
export const createComment = async (req, res, next) => {
    try {
        console.log('payload : ', req.body);

        const { content, productId } = req.body;

        if (!content) {
            throw new AppError("내용은 필수로 입력해주십시오", 400);
        }
        else if (!productId) {
            throw new AppError("댓글을 달 상품의 id가 지정되지 않았습니다.", 400);
        }
        const comment = await commentService.createProductComment({ content, productId });

        res.status(201).json(comment);
    } catch (error) {
     

        next(error);
    }

};

// 댓글조회
export const loadComments = async (req, res, next) => {
    try {
        const { productId, cursor, limit = 10 } = req.query;
        if (!productId) {
            throw new AppError("상품의 id 미지정", 400);
        }
        const comments = await commentService.getProductComments({
            productId,
            cursor,
            limit,
        });
        return res.json(comments);
    } catch (error) {
       next(error);
    }
};
//댓글 수정
export const editComment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const comment = await commentService.updateProductComment(id, req.body);
        return res.json(comment);

    } catch (error) {
        next(error);
    }
};
//댓글 삭제
export const removeComment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const comment = await commentService.removeProductComment(id);

        console.log("댓글 아이디 ", req.params.id);

        if (!comment) {
            throw new AppError("존재하지 않는 댓글입니다", 404);
            return;
        };
        return res.json(comment);
    } catch (error) {
        next(error);
    }

}
