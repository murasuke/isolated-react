import React from 'react';
import ReactDOMClient from 'react-dom/client';
import IsolatedScope from './IsolatedScope';

/**
 * React ComponentをWebページへ表示するためのユーティリティー関数
 * ・Shadow DOMを使用して外部から独立した領域(member.cssなどを適用しない)に表示する
 * @param rootId React Componentを埋め込み先id
 * @param Component 表示対象Component(jsxを利用するため先頭を大文字にしている)
 * @param props Componentに渡すprops
 * @param styleSheets Shadow DOMに適用するスタイルシート
 */
export function reactShadowDOMRenderer<T>(
  rootId: string,
  Component: React.FC<T>,
  props: T = null,
  styleSheetURLs: string[] = []
) {
  const onPortalContainer = (container: HTMLElement) => {
    // portalのコンテナが作成されたときに呼び出される
    // ダイアログなどportalを利用するコンポーネントに渡す必要がある
    // 暫定としてglobalに保持している
    window['portalContainer'] = container; // ダイアログ等作成時にElementが必要なためwindowに保持しておく(暫定対応)
    console.log('portal container created', container);
  };

  const container = document.getElementById(rootId);
  const root = ReactDOMClient.createRoot(container!);
  root.render(
    <IsolatedScope
      styleSheetURLs={styleSheetURLs}
      onPortalContainer={onPortalContainer}
    >
      <Component {...props} />
    </IsolatedScope>
  );
}
