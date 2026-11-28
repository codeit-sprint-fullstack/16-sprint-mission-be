import { AppError } from '../errors/customError.js';
import * as authService from '../services/auth.service.js';

// 회원가입
export const createUser = async (req, res, next) => {
    try {
        console.log('payload : ', req.body);

        const { email, nickname, image, imageUrl, password } = req.body;

        
        if (!email || !nickname || !password) {
            throw new AppError("이메일, 닉네임, 비밀번호는 필수 입력값입니다.", 400);
        }

        const user = await authService.createUser({
            email,
            nickname,
            image: image || imageUrl || null,
            password
        });

        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
};

// 로그인
export const signIn = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            throw new AppError("이메일과 비밀번호를 모두 입력해주세요.", 400);
        }
        const result = await authService.signIn({ email, password });
        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};