<<<<<<< HEAD
import dotenv from "dotenv";
import app from "./app";
import connectDB from "./config/db/db";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.log("Failed to start server:", error);
  }
};

startServer();
=======
import express from "express";
import dotenv from "dotenv";
import logger from "./utils/logger";
import connectDB from "./config/db";
import morgan from "morgan";
import { env } from "./config/env";


dotenv.config()

connectDB();

const app = express()

app.use(morgan('dev'))

app.use(express.json({ limit: "50mb"}))
app.use(express.urlencoded({ limit: "50mb", extended: true}))


const PORT = env.PORT;
app.listen(PORT, () => {
    logger.info(`
=================================
 Server Started
 URL: http://localhost:${PORT}
 Mode: ${process.env.NODE_ENV}
=================================
`);
})

>>>>>>> 8bef7cb63bc6571ac12722966020b84a8f11a993
