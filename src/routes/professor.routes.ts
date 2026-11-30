import { Router } from "express";
import { ProfessorController } from "../controllers/ProfessorController";
import { autenticarJWT, permitirPerfis } from "../middlewares/authMiddleware";
import { PerfilUsuario } from "../models/enums";

const router = Router();
const professorController = new ProfessorController();

// busca publica/aberta de professores com horarios disponiveis
router.get("/", (req, res) => professorController.buscarProfessoresDisponiveis(req, res));

// disciplinas
router.get("/disciplinas", (req, res) => professorController.listarDisciplinas(req, res));
router.post("/disciplinas", autenticarJWT, (req, res) =>
  professorController.criarDisciplina(req, res)
);

// gestao das proprias disponibilidades (somente perfil Professor)
router.get(
  "/minhas-disponibilidades",
  autenticarJWT,
  permitirPerfis(PerfilUsuario.PROFESSOR),
  (req, res) => professorController.minhasDisponibilidades(req, res)
);

router.post(
  "/disponibilidades",
  autenticarJWT,
  permitirPerfis(PerfilUsuario.PROFESSOR),
  (req, res) => professorController.cadastrarDisponibilidade(req, res)
);

router.delete(
  "/disponibilidades/:id",
  autenticarJWT,
  permitirPerfis(PerfilUsuario.PROFESSOR),
  (req, res) => professorController.removerDisponibilidade(req, res)
);

export default router;
