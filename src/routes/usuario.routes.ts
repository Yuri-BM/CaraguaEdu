import { Router } from "express";
import { UsuarioController } from "../controllers/UsuarioController";
import { autenticarJWT, permitirPerfis } from "../middlewares/authMiddleware";
import { PerfilUsuario } from "../models/enums";

const router = Router();
const usuarioController = new UsuarioController();

// cadastro aberto no MVP (fluxo de moderacao previsto para proxima etapa)
router.post("/", (req, res) => usuarioController.criar(req, res));

// rotas protegidas por token JWT
router.get("/", autenticarJWT, (req, res) => usuarioController.listar(req, res));
router.post(
  "/filhos",
  autenticarJWT,
  permitirPerfis(PerfilUsuario.RESPONSAVEL),
  (req, res) => usuarioController.vincularFilho(req, res)
);
router.get("/:id", autenticarJWT, (req, res) => usuarioController.buscarPorId(req, res));
router.put("/:id", autenticarJWT, (req, res) => usuarioController.atualizar(req, res));
router.delete("/:id", autenticarJWT, (req, res) => usuarioController.remover(req, res));

export default router;
