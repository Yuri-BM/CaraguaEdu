import { Router } from "express";
import { PerfilController } from "../controllers/PerfilController";
import { autenticarJWT, permitirPerfis } from "../middlewares/authMiddleware";
import { PerfilUsuario } from "../models/enums";

const router = Router();
const perfilController = new PerfilController();

router.use(autenticarJWT);

router.get("/", (req, res) => perfilController.obterMeuPerfil(req, res));
router.put("/", (req, res) => perfilController.atualizarMeuPerfil(req, res));
router.patch("/senha", (req, res) => perfilController.alterarSenha(req, res));
router.delete("/", (req, res) => perfilController.excluirMinhaConta(req, res));

router.post(
  "/filhos",
  permitirPerfis(PerfilUsuario.RESPONSAVEL),
  (req, res) => perfilController.cadastrarEVincularFilho(req, res)
);

router.delete(
  "/filhos/:alunoId",
  permitirPerfis(PerfilUsuario.RESPONSAVEL),
  (req, res) => perfilController.desvincularFilho(req, res)
);

export default router;
