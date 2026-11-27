import { Router } from "express";
import { ContratoController } from "../controllers/ContratoController";
import { autenticarJWT, permitirPerfis } from "../middlewares/authMiddleware";
import { PerfilUsuario } from "../models/enums";

const router = Router();
const contratoController = new ContratoController();

router.post(
  "/",
  autenticarJWT,
  permitirPerfis(PerfilUsuario.RESPONSAVEL),
  (req, res) => contratoController.criar(req, res)
);

router.get("/", autenticarJWT, (req, res) =>
  contratoController.listarMeusContratos(req, res)
);

router.patch("/:id", autenticarJWT, (req, res) =>
  contratoController.atualizarStatus(req, res)
);

export default router;
