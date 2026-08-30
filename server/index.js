import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import multer from "multer";
import { analizarIndicaciones } from "./analyzer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const ALLOWED_MEDIA_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MEDIA_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Formato de imagen no soportado. Usa JPG, PNG, WEBP o GIF."));
    }
  },
});

app.use(express.static(path.join(__dirname, "..", "public")));

app.post("/api/analyze", (req, res) => {
  upload.single("image")(req, res, async (uploadError) => {
    if (uploadError) {
      return res.status(400).json({ error: uploadError.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No se recibio ninguna imagen." });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({
        error: "El servidor no tiene configurada ANTHROPIC_API_KEY. Revisa el archivo .env.",
      });
    }

    try {
      const resultado = await analizarIndicaciones({
        base64Data: req.file.buffer.toString("base64"),
        mediaType: req.file.mimetype,
      });
      res.json(resultado);
    } catch (error) {
      console.error("Error analizando indicaciones:", error);
      res.status(502).json({
        error: error.message || "Ocurrio un error al analizar la imagen con el modelo.",
      });
    }
  });
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.ANTHROPIC_API_KEY) });
});

app.listen(PORT, () => {
  console.log(`Analizador de indicaciones medicas escuchando en http://localhost:${PORT}`);
});
