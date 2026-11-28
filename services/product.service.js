import { prisma } from '../db.js';
function formatProduct(product, currentUserId = null) {
    if (!product) return null;
    const { owner, favorites, ...rest } = product;
    return {
        ...rest,
        ownerNickname: owner ? owner.nickname : null,
        isFavorite: currentUserId && favorites ? favorites.length > 0 : false,
    };
}
//상품 등록하기
export const createProduct = async (productData, userId = 1) => {
    const product = await prisma.product.create({
        data: {
            ...productData,
            ownerId: userId,
        },
        include: {
            owner: {
                select: {
                    nickname: true
                }
            }
        }
    });

    return formatProduct(product, userId);
}
//단일 상품 조회
export const getProductById = async (id, currentUserId = null) => {
    const product = await prisma.product.findUnique({
        where: {
            id: Number(id)
        },
        include: {
            owner: { select: { nickname: true } },
            favorites: currentUserId
                ? { where: { userId: Number(currentUserId) } }
                : false,
        }
    });

    if (!product) return null;
    return formatProduct(product, currentUserId);
}
//상품여러개조회
export const getProductList = async ({ page = 1, pageSize = 10, orderBy = 'recent', keyword, currentUserId = null }) => {
    const pageNum = Number(page) || 1;
    const size = Number(pageSize) || 10;
    // 검색 조건 (키워드가 있으면 name, description에 대해 OR 검색)
    const where = keyword
        ? {
            OR: [
                { name: { contains: keyword } },
                { description: { contains: keyword } },
            ],
        }
        : {};
    // 정렬 조건
    const orderCondition =
        orderBy === 'favorite'
            ? { favoriteCount: 'desc' }
            : { createdAt: 'desc' };
    // 목록과 총 개수를 병렬로 조회 (Promise.all)
    const [products, totalCount] = await Promise.all([
        prisma.product.findMany({
            where,
            orderBy: orderCondition,
            skip: (pageNum - 1) * size,
            take: size,
            include: {
                owner: { select: { nickname: true } },
                favorites: currentUserId
                    ? { where: { userId: Number(currentUserId) } }
                    : false,
            }
        }),
        prisma.product.count({ where }),
    ]);
    return {
        list: products.map((item) => formatProduct(item, currentUserId)),
        totalCount,
    };
};
//상품수정
export const updateProduct = async (id, data, currentUserId = 1) => {
    const target = await prisma.product.findUnique({
        where: { id: Number(id) }
    });
    if (!target) {
        const error = new Error("상품을 찾을 수 없습니다.");
        error.status = 404;
        throw error;
    }
    const product = await prisma.product.update({
        where: {
            id: Number(id)
        },
        data,
        include: {
            owner: { select: { nickname: true } },
            favorites: currentUserId
                ? { where: { userId: Number(currentUserId) } }
                : false,
        }
    });
    return formatProduct(product, currentUserId);
};

// 삭제
export const deleteProduct = async (id, currentUserId = 1) => {
    const target = await prisma.product.findUnique({
        where: { id: Number(id) }
    });
    if (!target) {
        const error = new Error("상품을 찾을 수 없습니다.");
        error.status = 404;
        throw error;
    }
    return await prisma.product.delete({
        where: {
            id: Number(id)
        }
    });
};

// 좋아요 등록
export const addFavorite = async (productId, userId = 1) => {
    return await prisma.$transaction(async (tx) => {
        const existing = await tx.productFavorite.findUnique({
            where: {
                userId_productId: {
                    userId: Number(userId),
                    productId: Number(productId),
                }
            }
        });
        if (existing) {
            const error = new Error("이미 좋아요를 누른 상품입니다.");
            error.status = 409;
            throw error;
        }
        await tx.productFavorite.create({
            data: {
                userId: Number(userId),
                productId: Number(productId),
            }
        });
        const updated = await tx.product.update({
            where: { id: Number(productId) },
            data: { favoriteCount: { increment: 1 } },
            include: {
                owner: { select: { nickname: true } }
            }
        });
        const { owner, ...rest } = updated;
        return {
            ...rest,
            ownerNickname: owner ? owner.nickname : null,
            isFavorite: true,
        };
    });
};
// 좋아요 취소
export const removeFavorite = async (productId, userId = 1) => {
    return await prisma.$transaction(async (tx) => {
        await tx.productFavorite.delete({
            where: {
                userId_productId: {
                    userId: Number(userId),
                    productId: Number(productId),
                }
            }
        });
        const updated = await tx.product.update({
            where: { id: Number(productId) },
            data: { favoriteCount: { decrement: 1 } },
            include: {
                owner: { select: { nickname: true } }
            }
        });
        const { owner, ...rest } = updated;
        return {
            ...rest,
            ownerNickname: owner ? owner.nickname : null,
            isFavorite: false,
        };
    });
};