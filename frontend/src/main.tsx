import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RandomApp } from "./RandomApp";
import "./tailwind.css";

// 開発用エントリポイント
// Viteのdev serverでReactの動作確認用のエントリポイント
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RandomApp />
  </StrictMode>,
);
