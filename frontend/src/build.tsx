export { reactShadowDOMRenderer } from './reactRenderer';
export { default as IsolatedScope } from './IsolatedScope';
import "./tailwind.css";

// 本番用エントリポイント
// Node.js アプリ側から import できるように、埋め込み用の部品をまとめて export する。
export { RandomApp } from './RandomApp';
