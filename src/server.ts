import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { conectarBanco } from "./config/database";
import routes from "./routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// serve uma pagina simples em public/ para demonstracao rapida no navegador
app.use(express.static(path.join(__dirname, "..", "public")));

app.use(routes);

conectarBanco().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor Caragua Edu rodando em http://localhost:${PORT}`);
  });
});
