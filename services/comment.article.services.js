import { prisma } from '../db.js';

export const createArticleComment = async (content, articleId) => {
    const comment = await prisma.comment.create({
        data: {
            content, articleId: Number(articleId)
        }
    });

    return comment;
}

export const getArticleComments = async (articleId, cursor, limit) => {
    const comments = await prisma.comment.findMany({
        where: {
            articleId: Number(articleId),
            ...(cursor && {
                id: {
                    lt: Number(cursor),
                },
            }),
        },
        orderBy: {
            id: 'desc',
        },
        take: Number(limit),
    });
    return comments;
}

export const updateArticleComment = async(id, data) => {
    const comment = await prisma.comment.update({
        where : {
            id : Number(id),
        },
        data,
    });

    return comment;
}

export const removeArticleComment = async(id) => {
    const comment = await prisma.comment.delete({
        where:{
            id : Number(id),
        }
    })

    return comment;
}
