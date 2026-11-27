import mongoose from "mongoose";

export async function conectarBanco(): Promise<void> {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caragua_edu";

  try {
    await mongoose.connect(uri);
    console.log("MongoDB conectado com sucesso em:", mongoose.connection.name);
  } catch (err) {
    console.error("Erro ao conectar no MongoDB:", err);
    process.exit(1);
  }
}
