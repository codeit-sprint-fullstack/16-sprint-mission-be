import 'dotenv/config';
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ 
    connectionString: process.env.POSTGRE_URL
});

const prisma = new PrismaClient({ adapter });

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
    console.log("🌱 기존 데이터 초기화 중...");
    // 외래키 순서에 맞춰 기존 데이터 삭제
    await prisma.productFavorite.deleteMany({});
    await prisma.articleLike.deleteMany({});
    await prisma.commentProduct.deleteMany({});
    await prisma.comment.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.article.deleteMany({});
    await prisma.user.deleteMany({});

    console.log("👤 1. 유저 10명 생성 중...");
    const sampleUsers = Array.from({ length: 10 }, (_, i) => ({
        email: `user${i + 1}@example.com`,
        nickname: `판다러너_${i + 1}`,
        image: `https://api.dicebear.com/7.x/bottts/svg?seed=user${i + 1}`,
        encryptedPassword: "hashed_dummy_password_12345", // 더미 해시 암호
    }));

    for (const u of sampleUsers) {
        await prisma.user.create({ data: u });
    }

    console.log("📦 2. 상품 50개 생성 중...");
    const categories = ["전자제품", "가구", "의류", "도서", "생활용품", "스포츠"];
    const productData = Array.from({ length: 50 }, (_, i) => {
        const ownerId = getRandomInt(1, 10);
        const tag = categories[i % categories.length];
        return {
            name: `${tag} 아이템 ${i + 1}`,
            description: `이 상품은 ${ownerId}번 판다러너가 애지중지 사용하던 ${tag}입니다. 상태 정말 좋습니다!`,
            tags: [tag, "급처", "인기"],
            images: [
                `https://picsum.photos/seed/product${i + 1}/400/400`,
                `https://picsum.photos/seed/product${i + 1}_2/400/400`
            ],
            price: getRandomInt(5, 150) * 1000,
            ownerId: ownerId,
            favoriteCount: 0,
        };
    });

    for (const p of productData) {
        await prisma.product.create({ data: p });
    }

    console.log("📝 3. 게시글 40개 생성 중...");
    const articleData = Array.from({ length: 40 }, (_, i) => {
        const writerId = getRandomInt(1, 10);
        return {
            title: `[자유/질문] ${i + 1}번째 거래 꿀팁 및 후기 나눕니다`,
            content: `안녕하세요! 판다마켓에서 거래하면서 느낀 꿀팁입니다. 다들 매너거래 하세요! (작성자: ${writerId}번)`,
            image: i % 2 === 0 ? `https://picsum.photos/seed/article${i + 1}/600/400` : null,
            writerId: writerId,
            likeCount: 0,
        };
    });

    for (const a of articleData) {
        await prisma.article.create({ data: a });
    }

    console.log("❤️ 4. 상품 찜하기(Favorite) & 게시글 좋아요(Like) 생성 및 카운트 동기화...");
    // 1번 사용자가 앞쪽 상품 10개와 게시글 10개에 좋아요를 누르도록 설정
    for (let pId = 1; pId <= 10; pId++) {
        await prisma.productFavorite.create({
            data: { userId: 1, productId: pId }
        });
        await prisma.product.update({
            where: { id: pId },
            data: { favoriteCount: { increment: 1 } }
        });
    }

    for (let aId = 1; aId <= 10; aId++) {
        await prisma.articleLike.create({
            data: { userId: 1, articleId: aId }
        });
        await prisma.article.update({
            where: { id: aId },
            data: { likeCount: { increment: 1 } }
        });
    }

    console.log("💬 5. 상품 댓글(80개) & 게시글 댓글(80개) 생성 중...");
    await prisma.commentProduct.createMany({
        data: Array.from({ length: 80 }, (_, i) => ({
            content: `이 상품 아직 구매 가능한가요? (${i + 1}번째 문의)`,
            productId: (i % 50) + 1,
        }))
    });

    await prisma.comment.createMany({
        data: Array.from({ length: 80 }, (_, i) => ({
            content: `좋은 정보 감사합니다! 많은 도움이 되었어요 (${i + 1})`,
            articleId: (i % 40) + 1,
        }))
    });

    // PostgreSQL 시퀀스를 현재 최대 ID 값으로 동기화 (users_pkey 등 충돌 방지)
    await prisma.$executeRawUnsafe(`SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 1) FROM users));`);
    await prisma.$executeRawUnsafe(`SELECT setval('products_id_seq', (SELECT COALESCE(MAX(id), 1) FROM products));`);
    await prisma.$executeRawUnsafe(`SELECT setval('articles_id_seq', (SELECT COALESCE(MAX(id), 1) FROM articles));`);

    console.log("🎉 시드 데이터 생성이 성공적으로 완료되었습니다!");
    console.log("   - User: 10명 (1번 유저는 상품/게시글 1~10번에 좋아요를 누른 상태)");
    console.log("   - Product: 50개");
    console.log("   - Article: 40개");
    console.log("   - Comments: 상품 댓글 80개 / 게시글 댓글 80개");
}

main()
    .catch((e) => {
        console.error("❌ 시드 생성 중 오류 발생:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
