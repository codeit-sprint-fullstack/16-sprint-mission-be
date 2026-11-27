import { prisma } from '../db.js';


function formatArticle(article, currentUserId = null) {
    if (!article) return null;
    const { writer, likes, ...rest } = article;

    return {
        ...rest,
        writer: writer
            ? { id: writer.id, nickname: writer.nickname }
            : { id: rest.writerId || 1, nickname: '알 수 없음' },
    
        isLiked: currentUserId && likes ? likes.length > 0 : false,
    };
}

// 게시글 생성
export const createArticle = async (articleData, userId = 1) => {
    const article = await prisma.article.create({
        data: {
            title: articleData.title,
            content: articleData.content,
            image: articleData.image || articleData.imageUrl || null,
            writerId: userId,
        },
        include: {
            writer: {
                select: { id: true, nickname: true },
            },
        },
    });

    return formatArticle(article, userId);
};

// 게시글 1개 상세 조회
export const getArticleById = async (id, currentUserId = null) => {
    const article = await prisma.article.findUnique({
        where: {
            id: Number(id),
        },
        include: {
            writer: {
                select: { id: true, nickname: true },
            },
            likes: currentUserId
                ? { where: { userId: Number(currentUserId) } }
                : false,
        },
    });

    if (!article) return null;
    return formatArticle(article, currentUserId);
};

// 게시글 목록 조회
export const getArticleList = async ({
    page = 1,
    pageSize = 10,
    orderBy = 'recent',
    keyword,
    currentUserId = null,
}) => {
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
        orderBy === 'favorite' || orderBy === 'like'
            ? { likeCount: 'desc' }
            : { createdAt: 'desc' };


    const [articles, totalCount] = await Promise.all([
        prisma.article.findMany({
            where,
            orderBy: orderCondition,
            skip: (pageNum - 1) * size,
            take: size,
            include: {
                writer: {
                    select: { id: true, nickname: true },
                },
                likes: currentUserId
                    ? { where: { userId: Number(currentUserId) } }
                    : false,
            },
        }),
        prisma.article.count({ where }),
    ]);

    return {
        list: articles.map((article) => formatArticle(article, currentUserId)),
        totalCount,
    };
};

// 게시글 수정
export const editArticle = async (id, data, currentUserId = 1) => {
    const target = await prisma.article.findUnique({
        where: { id: Number(id) },
    });
    if (!target) {
        const error = new Error('게시글을 찾을 수 없습니다.');
        error.status = 404;
        throw error;
    }

   
    const updateData = { ...data };
    if (updateData.imageUrl !== undefined) {
        updateData.image = updateData.imageUrl;
        delete updateData.imageUrl;
    }

    const article = await prisma.article.update({
        where: { id: Number(id) },
        data: updateData,
        include: {
            writer: {
                select: { id: true, nickname: true },
            },
            likes: currentUserId
                ? { where: { userId: Number(currentUserId) } }
                : false,
        },
    });

    return formatArticle(article, currentUserId);
};

// 게시글 삭제
export const deleteArticle = async (id, currentUserId = 1) => {
    const target = await prisma.article.findUnique({
        where: { id: Number(id) },
    });
    if (!target) {
        const error = new Error('게시글을 찾을 수 없습니다.');
        error.status = 404;
        throw error;
    }

    return await prisma.article.delete({
        where: { id: Number(id) },
    });
};

//게시글 좋아요 등록
export const addLike = async (articleId, userId = 1) => {
    return await prisma.$transaction(async (tx) => {
        const existing = await tx.articleLike.findUnique({
            where: {
                userId_articleId: {
                    userId: Number(userId),
                    articleId: Number(articleId),
                },
            },
        });

        if (existing) {
            const error = new Error('이미 좋아요를 누른 게시글입니다.');
            error.status = 409;
            throw error;
        }

        await tx.articleLike.create({
            data: {
                userId: Number(userId),
                articleId: Number(articleId),
            },
        });

        const updated = await tx.article.update({
            where: { id: Number(articleId) },
            data: { likeCount: { increment: 1 } },
            include: {
                writer: {
                    select: { id: true, nickname: true },
                },
            },
        });

        const { writer, ...rest } = updated;
        return {
            ...rest,
            writer: writer ? { id: writer.id, nickname: writer.nickname } : null,
            isLiked: true,
        };
    });
};

//게시글 좋아요 취소
export const removeLike = async (articleId, userId = 1) => {
    return await prisma.$transaction(async (tx) => {
        await tx.articleLike.delete({
            where: {
                userId_articleId: {
                    userId: Number(userId),
                    articleId: Number(articleId),
                },
            },
        });

        const updated = await tx.article.update({
            where: { id: Number(articleId) },
            data: { likeCount: { decrement: 1 } },
            include: {
                writer: {
                    select: { id: true, nickname: true },
                },
            },
        });

        const { writer, ...rest } = updated;
        return {
            ...rest,
            writer: writer ? { id: writer.id, nickname: writer.nickname } : null,
            isLiked: false,
        };
    });
};

