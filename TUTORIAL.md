# 既存のクラシックWebアプリにReactを後付けするチュートリアル

このチュートリアルは、クラシックWebアプリに対して、あとから「Vite + React」環境を追加し、最終的にShadow DOMの中へReactを埋め込むまで流れを確認してききます。

1. 後からViteを追加して、Reactが動くことを最低限確認する
2. Tailwindを追加し、Shadow DOM内でも正しくスタイルが適用されることを確認
3. `<IsolatedScope>` で既存Webアプリ内にReactが埋め込まれることを確認

## 前提

- すでにクラシックWebアプリ(このプロジェクトでは Node.js+EJSで代用)がある
- Vite環境は`frontend/`内に作成し、そこへReactコンポーネントを追加する

このリポジトリでは、既存アプリ側は次のような役割です。

- `server.js`: Expressサーバー
- `views/random.ejs`: 既存のEJSページ
- `views/random-react.ejs`: Reactを埋め込むページ
- `lib/random.js`: サーバー側で使う乱数生成ロジック

## Step 1. 既存のクラシックWebアプリを確認する

まずは、既存のWebアプリ(Node.js + EJS)だけで動くページを確認します。

```bash
npm install
npm run server
```

ブラウザで次を開きます。

- `http://localhost:3000/random`

サーバー側で生成した乱数値をページ(EJS)内に埋め込めむサンプルです。


1から作成する場合は、下記コマンドで必要なパッケージをインストール
```
npm init -y
npm install express ejs
```

server.js, lib/random.js, views/random.ejs を作成します


## Step 2. Vite + Reactを追加する

次に、`frontend/` にVite + Reactを追加します。

このリポジトリではすでに `frontend/` が用意されていますが、実際には下記コマンドで「Reactの開発環境」を追加します。
```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
rm ./src/App.css ./src/App.tsx ./src/index.css
touch ./src/RandomApp.tsx
# RandomApp.tsx を編集(既存のWebアプリと同等の機能を実装)
# main.tsx で RandomApp.tsx を読み込んで表示するように変更
```

### 開発環境の確認

```bash
cd frontend
npm install
npm run dev
```

ブラウザで次を開きます。

- `http://localhost:5173/`

ここでReactの画面が表示できれば、Viteが追加できています。

### この段階で見るポイント

- React単体で画面が出ること
- `frontend/src/main.tsx` が開発用エントリポイントになっていること
- `frontend/src/RandomApp.tsx` で、既存のEJSページと同じ機能が実装されていること

## Step 3. Tailwindを追加する

Reactが動いたら、次にTailwindを追加します。
このリポジトリでは既にインストール済みですが、下記の手順を行います。

```bash
cd frontend
npm install tailwindcss @tailwindcss/vite
```

Tailwindをビルドするため `frontend/vite.config.ts`へプラグインを追加します

```diff
+ import tailwindcss from "@tailwindcss/vite"
export default defineConfig({
-  plugins: [react()],
+  plugins: [
+    react(),
+    tailwindcss()
+  ],
```

`frontend/src/tailwind.css`を作成します。
この時点では、は下記１行のみを追加します

```css
@import "tailwindcss";
```

その後、`frontend/src/RandomApp.tsx`へスタイルを適用するため、Tailwindのクラスを追加します

```tsx
  return (
    <div className="m-4 p-4 border-2 border-gray-300 rounded">
      <h2>React Random Component</h2>
      <p>
        ランダムな値:{" "}
        <strong>{value ?? "未取得"}</strong>
      </p>
      <button type="button" onClick={fetchRandom} className="mt-4 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 font-bold">
        ランダム値を取得
      </button>
    </div>
  );
```

### 確認したいこと

- ボタンや枠線にTailwindのクラスがスタイルが適用されていること

この段階ではまだShadow DOMを使っていません。
まずは「React ＋ Tailwindが動く」ことを確認します。

### 関連ファイル

- `frontend/src/tailwind.css`
- `frontend/src/RandomApp.tsx`
- `frontend/vite.config.ts`


## Step 4. Shadow DOMに対応する

次に、ReactをShadow DOMの中へ描画するように変更します。

ここが、このサンプルの大きなポイントです。  
通常のDOMにそのまま描画すると、既存WebアプリのCSSとぶつかることがあります。そこで `<IsolatedScope>` を使って、ReactをShadow DOM内に隔離します。

### 役割

- `frontend/src/IsolatedScope.tsx`
  - Shadow DOMを作る
  - Shadow DOM内にReactの描画先を用意する
- `frontend/src/tailwind.css`
  - Shadow DOM内で未定義となってしまう`変数の定義`を追加する
- `frontend/src/reactRenderer.tsx`
  - そのShadow DOMにReactを描画する
- `frontend/src/build.tsx`
  - 既存アプリから読み込める形で、埋め込み用の部品と画面をexportする
- `frontend/vite.config.ts`
  - ライブラリモードを利用して `build.tsx`をビルドし、既存Webアプリ側へ配置する
  - 出力ファイル名を`index.js`固定にする
  - 実行時エラー回避のため、`process.env.NODE_ENV`を定義


`frontend/src/tailwind.css`
```css
/* Shadow-DOM内で未定義となってしまうため、変数の定義を追加 */
@layer properties {
    :host,
    :host * {
        --tw-divide-y-reverse: 0;
        --tw-border-style: solid;
        --tw-font-weight: initial;
        /* ～ 以下省略 ～ */
```
Shadow DOMホスト`:host`にCSS変数を追加(再定義)します


### 確認したいこと

- ReactがShadow DOM内で描画されること
- 既存ページのCSSの影響を受けなくなること
- Shadow DOM内で必要なCSSを読み込めること

## Step 5. 既存Webアプリ内に表示する

最後に、Reactを既存のEJSページから読み込みます。

### 流れ

1. `server.js` で `/random-react` を追加する
2. `views/random-react.ejs` で `/react/assets/index.js` を読み込む
3. サーバー側の値を `props` としてReactに渡す
4. `<IsolatedScope>` 経由で `RandomApp` を表示する

`/random-react`
```js
// React を Shadow DOM で埋め込んだページ
app.get("/random-react", (req, res) => {
  const value = getRandomDigit();
  res.render("random-react", {
    value,
  });
});
```
サーバー側の値(value)をEJSに渡します


`views/random-react.ejs`
```html
<body>
  <h1>Random Value</h1>
  <script type="module">
    import {
        reactShadowDOMRenderer,
        RandomApp
    } from '/react/assets/index.js';
    const props = { initialValue: <%- JSON.stringify(value) %> };
    // サーバー側の値を JSON として渡して、React 側でそのまま使えるようにする
    const css_url = '/react/assets/frontend.css';
    reactShadowDOMRenderer('root', RandomApp, props, [css_url]);
  </script>

  <div id="root"></div>
</body>
```

reactShadowDOMRenderer()内で、 `<IsolatedScope>`を使って、Shadow DOM内にReactを描画しています

### 確認

```bash
npm run frontend:build
npm run server
```

ブラウザで次を開きます。

- `http://localhost:3000/random-react`

既存のクラシックWebアプリ(EJS)のページの中に、Reactのコンポーネントが表示されていれば完成です。
