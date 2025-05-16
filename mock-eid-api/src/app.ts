import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import routes from "./routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// 미들웨어
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API 라우트
app.use("/api", routes);

// 서버 시작
app.listen(PORT, () => {
  console.log(`Mock eID API Server running on port ${PORT}`);
});

export default app;
