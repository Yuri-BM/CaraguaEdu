import { Router } from "express";
import authRoutes from "./auth.routes";
import usuarioRoutes from "./usuario.routes";
import professorRoutes from "./professor.routes";
import contratoRoutes from "./contrato.routes";

const routes = Router();

routes.get("/health", (_req, res) => {
  res.json({ status: "ok", projeto: "Caragua Edu - MVP" });
});

routes.use("/auth", authRoutes);
routes.use("/usuarios", usuarioRoutes);
routes.use("/professores", professorRoutes);
routes.use("/contratos", contratoRoutes);

// TODO: modulos planejados na modelagem UML para entregas futuras
routes.get("/foruns", (_req, res) => {
  res.status(501).json({
    mensagem: "Modulo de foruns previsto para a proxima fase do Caragua Edu.",
  });
});

routes.get("/acompanhamentos", (_req, res) => {
  res.status(501).json({
    mensagem: "Modulo de acompanhamento pedagogico previsto para a proxima fase.",
  });
});

export default routes;
