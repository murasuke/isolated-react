import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getRandomDigit } from "./lib/random.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// EJS設定
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 静的ファイル
app.use(express.static(path.join(__dirname, "public")));

// REST API
app.get("/api/random", (req, res) => {
  const value = getRandomDigit();
  console.log(`Generated random value: ${value}`);
  res.json({
    value,
  });
});

// EJSページ
app.get("/random", (req, res) => {
  const value = getRandomDigit();
  res.render("random", {
    value,
  });
});

// React を Shadow DOM で埋め込んだページ
app.get("/random-react", (req, res) => {
  const value = getRandomDigit();
  res.render("random-react", {
    value,
  });
});

// / は public/index.html が返される
app.listen(port, () => {
  console.log(`Server is running: http://localhost:${port}`);
});
