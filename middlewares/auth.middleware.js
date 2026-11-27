import jwt from 'jsonwebtoken';
import { AppError } from '../errors/customError.js';
import { prisma } from '../db.js';

export const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

   
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('인증 토큰이 필요합니다.', 401);
        }

        const token = authHeader.split(' ')[1];
        const secretKey = process.env.JWT_SECRET || 'fallback-secret-key';

        // 토큰 검증
        let decoded;
        try {
            decoded = jwt.verify(token, secretKey);
        } catch (err) {
            throw new AppError('유효하지 않거나 만료된 토큰입니다.', 401);
        }

        // 토큰 안의 userId가 실제 DB에 존재하는지 확인
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, email: true, nickname: true }
        });

        if (!user) {
            throw new AppError('존재하지 않는 유저입니다.', 401);
        }

        
        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};
