# 未来を、売りに行こう。｜Agent Shift

なぜ今、AIエージェントなのか。Bingとの出会い、HubSpotでAIエージェントを売る私の葛藤から、今日一社に送る提案までをつなぐ全12枚のプレゼンテーションです。

手すりの相談と業務フローは架空の例です。6領域・44の役割は業務設計案であり、製品仕様ではありません。相談件数の試算は短縮時間をすべて相談に充てる仮定で、成果の保証ではありません。個人の作品であり、所属先の公式見解ではありません。

- 左右スワイプ・画面下の矢印・キーボードの左右キーでページ送り。目次から各スライドに移動できます。
- A キーで自動送り、対応ブラウザでは F キーで全画面表示を切り替えます。BGMは任意です。
- 9枚目で領域を選び、10枚目で短縮時間を調整できます。最後のスライドにはコピーできる提案文があります。

## オフラインでの配布

`python3 standalone.py > Agent-Shift.html` で画像・フォント・ライセンスを埋め込んだ単体HTMLを作成します。JavaScript対応のブラウザで開いてください。PDFにするには、Chromeの印刷で背景のグラフィックを有効にし、ヘッダーとフッターを無効にして保存してください。PDFには選択中の領域と試算値が反映されます。

## ローカル表示と編集

ビルド不要の静的サイトです。`python3 -m http.server 8000` で起動し、ブラウザで `http://localhost:8000/` を開いてください。GitHub Pages を使う場合は `gh-pages` ブランチのルートを公開元に設定します。

本文は `index.html`、演出とページ送りは `style.css` と `main.js` にあります。挿絵は本作のためにAIで生成しました。音楽はWeb Audio APIで合成しています。

本文用のフォントは [Shippori Mincho Medium](https://github.com/google/fonts/tree/main/ofl/shipporimincho) をサブセット化しています（[SIL Open Font License](assets/OFL.txt)）。文章の変更後は元のTTFを用意し、FontToolsとBrotliをインストールして以下を実行してください。

```sh
pyftsubset ShipporiMincho-Medium.ttf --text-file=index.html --text="$(cat main.js)" --flavor=woff2 --output-file=assets/mincho.woff2
```
