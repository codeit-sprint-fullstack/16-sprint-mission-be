import { prisma } from '../db.js';

export const createProduct = async (productData) => {
    const product = await prisma.product.create({
            data: productData,
        });

        return product;
}

export const getProductById = async (id) => {
    const product = await prisma.product.findUnique({
            where : {
                id : Number(id)
            }
        });

        return product;
}

export const getProductList = async ({ page = 1, pageSize = 10, orderBy = 'recent', keyword }) => {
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
        }),
        prisma.product.count({ where }),
    ]);
    return {
        list: products,
        totalCount,
    };
};

export const updateProduct = async(id, data) =>{
    const product = await prisma.product.update({
            where: {
                id: Number(id)
            },
            data
        });
        return product;
}

export const deleteProduct = async(id) => {
    const product = await prisma.product.delete({
            where: {
                id: Number(id)
            }
        })

        return product;
}