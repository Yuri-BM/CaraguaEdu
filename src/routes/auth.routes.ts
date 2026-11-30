import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { autenticarJWT } from "../middlewares/authMiddleware";

const router = Router();
const authController = new AuthController();

router.post("/register", (req, res) => authController.registrar(req, res));
router.post("/login", (req, res) => authController.login(req, res));
router.get("/me", autenticarJWT, (req, res) => authController.me(req, res));

export default router;
