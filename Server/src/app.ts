import express, { Application, Request, Response, NextFunction } from "express";
import morgan from "morgan";
import cors from "cors";
import { Router } from "express";
import authRoutes from './routes/auth/auth.routes';
import addressRoutes from './routes/address/address.route';
import profileRoutes from './routes/profile/profile.router';

const app: Application = express();
const router = Router();


app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/addresses", addressRoutes);
app.use("/api/v1/profile", profileRoutes);


export default app;
