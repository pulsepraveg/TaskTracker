import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from 'cookie-parser';
import path from "path";

dotenv.config();
const __dirname = path.resolve();

const app = express();
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());


if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("/:path{/:path}", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist", "index.html"));
  });

  // setInterval(() => {
  //   fetch("https://monkix.in/") // Replace with your Render domain
  //     .then(() => console.log("Pinged self to stay awake"))
  //     .catch((err) => console.error("Ping failed", err));
  // }, 5 * 60 * 1000); // 5 minutes

}

app.listen(process.env.PORT || 5001, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
