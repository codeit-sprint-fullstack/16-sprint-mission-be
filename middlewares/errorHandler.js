
export const errorHandler = (err, req, res, next) => {
    console.error("에러:", err);


    if (err.code === 'P2025') {
        return res.status(404).json({
            message: "요청하신 리소스를 찾을 수 없습니다."
        });
    }


    if (err.isOperational) {
        return res.status(err.statusCode).json({
            message: err.message
        });
    }

   
    return res.status(500).json({
        message: "서버 오류"
    });
};