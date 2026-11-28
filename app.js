import express from 'express';
import cors from 'cors';


import productRouter from './routes/product.routes.js';
import articleRouter from './routes/article.routes.js'
import commentArticleRouter from './routes/comment.article.routes.js'
import commentProductRouter from './routes/comment.product.routes.js'
import authRouter from './routes/auth.routes.js';
import uploadRouter from './routes/upload.routes.js'

import { errorHandler } from './middlewares/errorHandler.js';


const app = express();

app.use(cors());
app.use(express.json());


app.use('/uploads', express.static('uploads'));

app.use('/auth', authRouter);
app.use('/products', productRouter);
app.use('/upload', uploadRouter); 
app.use('/articles', articleRouter);
app.use('/comments/articles', commentArticleRouter);
app.use('/comments/products', commentProductRouter);

app.use(errorHandler);


export default app;