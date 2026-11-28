// services/comment.product.service.js
import { prisma } from '../db.js';

export const createProductComment = async ({ content, productId }) => {
    // 순수 데이터 처리 및 DB 작업
    const comment = await prisma.commentProduct.create({
        data: {
            content,
            productId: Number(productId),
        },
    });
    return comment;
};

export const getProductComments = async ({ productId, cursor, limit }) => {
    const comments = await prisma.commentProduct.findMany({
        where: {
            productId: Number(productId),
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
};

export const updateProductComment = async (id, data) => {
    const comment = await prisma.commentProduct.update({
        where: {
            id: Number(id)
        },
        data,
    });

    return comment;
}

export const removeProductComment = async (id) => {
    const comment = await prisma.commentProduct.delete({
        where: {
            id: Number(id)
        }
    });

    return comment;
}