import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { AppError } from '../errors/customError.js';

export const createUser = async (userData) => {
    const { email, nickname, image, password } = userData;


    const existing = await prisma.user.findUnique({
        where: { email }
    });
    if (existing) {
        throw new AppError("이미 존재하는 이메일입니다.", 409);
    }

    if (password.length < 8) {
        throw new AppError("비밀번호는 최소 8자 이상이어야 합니다.", 400);
    }
    const encryptedPassword = await bcrypt.hash(password, 10);


    const user = await prisma.user.create({
        data: {
            email,
            nickname,
            image,
            encryptedPassword,
        },
        select: {
            id: true,
            email: true,
            nickname: true,
            image: true,
            createdAt: true,
            updatedAt: true,
        }
    });

    return user;
};

//로그인
export const signIn = async ({ email, password }) => {
   
    const user = await prisma.user.findUnique({
        where: { email },
    });
    if (!user) {
        throw new AppError("이메일 또는 비밀번호가 일치하지 않습니다.", 400);
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.encryptedPassword);
    if (!isPasswordValid) {
        throw new AppError("이메일 또는 비밀번호가 일치하지 않습니다.", 400);
    }

    const secretKey = process.env.JWT_SECRET || 'fallback-secret-key';
    const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        secretKey,
        { expiresIn: '2h' } 
    );
  
    return {
        user: {
            id: user.id,
            email: user.email,
            nickname: user.nickname,
            image: user.image,
        },
        accessToken,
    };
};