# 人間に、何が残るのか。｜未来の余白

[短編を読む](https://taichi5home.github.io/why-ai-agents-now/) · [自動再生](https://taichi5home.github.io/why-ai-agents-now/?auto)

Bingとの出会いから、次の一本の電話まで。HubSpotでAIエージェントを売る営業の経験をもとにした全8章の短編小説です。作中の手すりの相談と業務の流れは架空の例です。所属先の公式見解ではありません。

- 左右スワイプ・画面下の矢印・キーボードの左右キーでページ送り。長い章は縦スクロールできます。
- 目次から各章へ移動できます。各章のURLは共有可能です。
- 「自動再生」または A キーで自動送りを切り替えます。BGMは任意です。

## ローカル表示と編集

ビルド不要の静的サイトです。`python3 -m http.server 8000` で起動し、ブラウザで `http://localhost:8000/` を開いてください。GitHub Pages は `gh-pages` ブランチのルートを配信します。

本文は `index.html`、演出とページ送りは `style.css` と `main.js` にあります。挿絵は本作のためにAIで生成しました。音楽はWeb Audio APIで合成しています。

本文用のフォントは [Shippori Mincho Medium](https://github.com/google/fonts/tree/main/ofl/shipporimincho) をサブセット化しています（[SIL Open Font License](assets/OFL.txt)）。文章の変更後は元のTTFを用意し、FontToolsとBrotliをインストールして以下を実行してください。

```sh
pyftsubset ShipporiMincho-Medium.ttf --text-file=index.html --text="$(cat main.js)" --flavor=woff2 --output-file=assets/mincho.woff2
```
