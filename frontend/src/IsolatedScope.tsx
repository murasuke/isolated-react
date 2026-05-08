/**
 * Shadow DOM内にReactを描画するためのコンポーネント
 */
import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';

type IsolatedScopeProps = {
  children: React.ReactNode;
  styleSheetURLs?: string[];
  onPortalContainer?: (container: HTMLElement) => void;
};

/**
 * Shadow DOM内にReactコンポーネントをレンダリングするコンポーネント
 * ・外部のスタイルシートの影響を受けない独立したスコープ (Shadow DOM) を提供します
 * ・`styleSheetURLs` プロパティを通じて、Shadow DOM 内部に適用するスタイルシートを制御できます
 * ・Portalを利用するコンポーネント(ダイアログなど)をShadow DOM内に配置するためのコンテナ `portal-container`)を提供します
 *  これにより、ダイアログがShadow DOMのスタイルスコープ内で適切にスタイルされます
 *
 * 使用例:
 * ```tsx
 * <IsolatedScope styleSheetURLs={['/bundle-react.css', '/other.css']}>
 *   <Button>Button Component</Button>
 * </IsolatedScope>
 * ```
 * @param children  レンダリングするReact子要素
 * @param styleSheetURLs Shadow DOM内部に適用するスタイルシートURLの配列 (オプション)
 * @param onPortalContainer Portal向けコンテナ要素(HTMLElement)を取得するためのコールバック関数 (オプション)
 *   このコールバック関数が`portal-container`要素を引数として呼び出されます
 *   ダイアログを表示する際のportalとしてコールバック引数を利用してください
 *
 */
const IsolatedScope: React.FC<IsolatedScopeProps> = ({
  children,
  styleSheetURLs,
  onPortalContainer,
}) => {
  const shadowHostRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<ReactDOM.Root | null>(null);

  useEffect(() => {
    if (shadowHostRef.current) {
      // Shadow DOMが存在しない場合に作成 (初回レンダー時のみ実行)
      const shadowRoot =
        shadowHostRef.current.shadowRoot ||
        shadowHostRef.current.attachShadow({ mode: 'open' });

      // 継承スタイルを遮断してスコープを分離
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(`:host {all: initial;}`);
      shadowRoot.adoptedStyleSheets = [sheet];

      // Shadow DOM 内に React コンポーネントをレンダリング
      if (!rootRef.current) {
        rootRef.current = ReactDOM.createRoot(shadowRoot);
      }

      rootRef.current.render(
        <div id="shadow-root">
          {styleSheetURLs?.map((url) => (
            <link rel="stylesheet" key={url} href={url}></link>
          ))}
          <div id="shadow-component-container">{children}</div>
          <div
            id="shadow-portal-container"
            ref={(portal) => {
              // マウントされたタイミングでコールバックを行う
              if (portal && onPortalContainer) {
                onPortalContainer(portal);
              }
            }}
          ></div>
        </div>
      );
    }
  }, [children, styleSheetURLs, onPortalContainer]);

  return <div id="isolated-scope-host" ref={shadowHostRef} />;
};

export default IsolatedScope;
