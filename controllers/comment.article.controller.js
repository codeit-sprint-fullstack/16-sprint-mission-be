//import { items } from '../data/testdata.js';
import { AppError } from '../errors/customError.js';
import * as commentService from '../services/comment.article.services.js'
//댓글 등록
export const createComment = async (req, res, next) => {
    try {
        console.log('payload : ', req.body);

        const { content, articleId } = req.body;

        if (!content) {
            throw new AppError("내용은 필수로 입력해주십시오", 400);
        }
        else if (!articleId) {
            throw new AppError("댓글들 달 게시글의 id가 지정되지 않았습니다", 400);
        
        }
        const comment = await commentService.createArticleComment(content, articleId);

        res.status(201).json(comment);
    } catch (error) {
        next(error);
    }

};

// 댓글조회
export const loadComments = async (req, res, next) => {
    try {
        let { articleId, cursor, limit } = req.query;
        articleId = Number(articleId);
        limit = Number(limit) || 10;

        if(!articleId){
            throw new AppError("게시글 아이디 미지정", 400);
        }

        
        const comments = await commentService.getArticleComments({
            articleId,
            cursor,
            limit,
        })

        return res.json(comments);
        

    } catch (error) {
      next(error);
    }
};
//댓글 수정
export const editComment = async (req, res, next) => {
   try {
        const {id} = req.params;
        const comment = await commentService.updateArticleComment(id, req.body);
        return res.json(comment);

    } catch (error) {
        next(error);
    }
};
//댓글 삭제
export const removeComment = async (req, res, next) => {
     try {
           const {id} = req.params;

           const comment = await commentService.removeArticleComment(id);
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
