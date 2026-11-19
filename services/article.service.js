import { prisma } from '../db.js';

export const createArticle = async(articleData) =>{
    const article = await prisma.article.create({
        data : articleData
    })

    return article;
}

export const getArticleById = async (id) => {
    const article = await prisma.article.findUnique({
            where: {
                id: Number(id)
            }
        });

        return article;
}

// services/article.service.js
export const getArticleList = async ({ page = 1, pageSize = 10, orderBy = 'recent', keyword }) => {
    const pageNum = Number(page) || 1;
    const size = Number(pageSize) || 10;

    const where = keyword
        ? {
              OR: [
                  { title: { contains: keyword } },
                  { content: { contains: keyword } },
              ],
          }
        : {};

    const orderCondition =
        orderBy === 'favorite'
            ? { favoriteCount: 'desc' }
            : { createdAt: 'desc' };

    // 목록과 총 개수를 병렬로 조회
    const [articles, totalCount] = await Promise.all([
        prisma.article.findMany({
            where,
            orderBy: orderCondition,
            skip: (pageNum - 1) * size,
            take: size,
        }),
        prisma.article.count({ where }),
    ]);

    return {
        list: articles,
        totalCount,
    };
};

export const editArticle = async(id, data) => {
const article = await prisma.article.update({
            where: {
                id: Number(id)
            },
            data
        });

        return article;

}

export const deleteArticle = async(id) => {
const article = await prisma.article.delete({
            where: {
                id: Number(id)
            }
        })

        return article;
}