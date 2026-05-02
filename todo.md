# 食堂DX - Project TODO

## Stripe 決済フロー

- [x] Stripe パッケージのインストールと設定
- [x] stripe.ts router の作成（createCheckoutSession, createVirtualBankAccount, confirmBankTransfer）
- [x] Checkout.tsx ページの作成（クレジットカード / 銀行振込の選択）
- [x] BankTransferPayment.tsx ページの作成（銀行振込情報表示）
- [x] success_url / cancel_url の修正（origin パラメータを使用）
- [x] subscription mode での初期費用の正しい処理（non-recurring line_item として追加）
- [x] Stripe Secret Key の環境変数化（STRIPE_SECRET_KEY）
- [x] dotenv で .env.local を読み込むように修正
- [x] stripe の遅延初期化（getStripe() 関数）でモジュールレベルエラーを解消
- [x] デモモードのフォールバック（STRIPE_SECRET_KEY 未設定時）
- [x] クレジットカード決済フロー動作確認（Stripe Checkout ページへのリダイレクト成功）
- [x] 銀行振込フロー動作確認（BankTransferPayment ページ表示成功）

## ランディングページ・ダッシュボード

- [x] ランディングページ（Home.tsx）の作成
- [x] ダッシュボードレイアウトの作成
- [x] 請求書管理ページの作成
- [x] 統計・レポートページの作成
- [x] 請求・プランページの作成
- [x] 設定ページの作成
- [x] プラン選択ページの作成

## 全機能実装（Phase 2）

### Phase 1: DBスキーマ
- [x] invoices テーブル（請求書データ）
- [x] subscriptions テーブル（サブスクリプション状態）
- [x] shop_profiles テーブル（店舗情報）
- [x] pnpm db:push でマイグレーション実行

### Phase 2: サーバーAPI
- [x] invoices router（一覧・詳細・作成・更新・削除・AI解析）
- [x] subscriptions router（現在のプラン取得・更新）
- [x] stats router（月次集計・カテゴリ別・前月比）
- [x] settings router（店舗情報取得・更新）
- [x] AI請求書読み取り（画像/PDF → LLM解析 → データ抽出）
- [x] ファイルアップロード（S3 storagePut）

### Phase 3: Stripe Webhook
- [x] /api/stripe/webhook エンドポイント
- [x] checkout.session.completed イベント処理
- [x] invoice.payment_succeeded イベント処理
- [x] サブスクリプション状態のDB更新

### Phase 4: フロントエンド更新
- [x] AuthContext を実tRPC認証に移行
- [x] DashboardLayout.tsx を実認証に切り替え
- [x] Invoices.tsx をモックデータ→実APIに切り替え（ファイルアップロード・AI読み取り）
- [x] Overview.tsx をモックデータ→実APIに切り替え
- [x] Reports.tsx をモックデータ→実APIに切り替え
- [x] Billing.tsx をモックデータ→実APIに切り替え
- [x] Settings.tsx に店舗情報編集フォームを追加（実API連携）
- [x] Login.tsx / Signup.tsx を Manus OAuth リダイレクト方式に更新

### テスト
- [x] vitest 全テスト通過（6/6）

## 価値提案リライト（2026-05-01）

- [x] LP ヒーロー見出しを「経理に奪われた10時間を、料理と家族に」に変更
- [x] LP サブコピーを「請求書撮影→自動仕分け→経費リスト出力。月末の残業がゼロに」に変更
- [x] LP 信頼要素を「導入店平均：経理作業 10時間→6分/月」に変更
- [x] ダッシュボード Overview に時短カウンター（処理済み枚数×15分）を実装
- [x] 時短カウンターのサブテキスト（浮いた時間でできること）を追加
- [x] 請求書ページにオンボーディング文言（1枚目・3枚目・7日後）を追加
- [x] 料金ページに「月額¥29,800 = 経理バイト 2時間分」の価値提案を追加
- [x] 料金ページに ROI 計算（時給1,500円×10時間=¥15,000節約）を追加

## トライアルフロー・決済タイミング統一（2026-05-01）

- [x] 全画面のトライアル表記を「14日間無料トライアル」に統一（LP・サインアップ・料金ページ・ダッシュボード）
- [x] Stripe Checkout に trial_period_days=14 を適用（14日後に初回請求）
- [x] Checkout ページの表示を「カード情報の登録のみ！14日後に初回請求）」に変更
- [x] ダッシュボード上部のトライアルステータスを「🎉 14日間無料トライアル中（残り○日）」に修正
- [x] トライアル終了後は「スタンダードプラン有効」に変更
- [x] サインアップページの「1,200+ 店舗が導入済み」を「βテスト実施中｜飲食店オーナーの声をもとに改善中」に変更
- [x] 決済ページのデモモード黄色バナーを削除

## プランページの差別化（2026-05-01）

- [x] 無料プラン → ライトプランに名称変更
- [x] スタンダード・プレミアムの機能を差別化：複数店舗管理・会計ソフト連携・月次レポート自動生成をプレミアムのみに追加
- [x] Plans.tsx・Home.tsx のプランカード機能リストを更新
- [x] lib/types.ts の PLANS 定義を更新

## DB・サーバー側の planId 統一（free → light）（2026-05-01）

- [x] drizzle/schema.ts の planId enum を 'free' → 'light' に変更
- [x] drizzle マイグレーション実行（pnpm db:push）
- [x] server/routers/subscriptions.ts の free 参照を light に統一
- [x] server/webhooks/stripe.ts の free 参照を light に統一
- [x] server/routers/stripe.ts の free 参照を light に統一
- [x] トライアルロジック・アクセス制御の free 参照を light に統一
- [x] クライアント側の PLAN_LABELS・参照を統一
- [x] 本番ビルド準備（pnpm build）

## トライアル期間を14日から7日に統一（2026-05-01）

- [x] 全画面の「14日間無料トライアル」を「7日間無料トライアル」に統一
- [x] Stripe trial_period_days を 14 → 7 に変更
- [x] webhook でトライアル期間を正しく処理

## リリース前の最終修正（2026-05-01）

- [x] Checkout.tsx・Plans.tsx の「14日後」を「7日後」に統一
- [x] monthlyInvoiceLimit デフォルト値を 10 → 30 に統一（DBスキーマ・ルーター・ウェブフック）
- [x] server/routers/stripe.ts の payment_method_types を 'customer_balance' → 'jp_bank' に変更
- [x] AuthContext の updateProfile() を実装（DB の subscription_status を更新）
- [x] BankTransferPayment.tsx を BankTransferCheckout.tsx へのリダイレクトに修正
- [x] BankTransferCheckout.tsx の confirmBankTransfer 結果判定を修正（success の場合のみ active に更新）
- [x] monthlyInvoiceLimit DB マイグレーション確認・本番ビルド実行
- [x] Stripe Webhook に payment_intent.succeeded ハンドラーを追加

## デモ動画実装（2026-05-01）

- [x] 30秒デモ動画を生成（ダッシュボード + 決済フロー + 日本語ナレーション）
- [x] Home.tsx の「デモを見る」ボタンをモーダル動画プレイヤーに変更
- [x] Dialog コンポーネントをインポート
- [x] 動画 URL を定数として設定
- [x] autoPlay・controls 属性で動画再生機能を実装

## 営業開始前チェックリスト（2026-05-02）

- [x] 本番DBテーブル（users, subscriptions, shop_profiles）の存在確認
- [x] アプリ起動時の自動マイグレーション確認・修正（drizzle migrate() に切り替え）
- [x] 新規ユーザー登録フロー（コード）の確認
- [x] OAuth コールバックでのサブスクリプション作成確認
- [x] エラーハンドリング確認（重複登録・エラー時メッセージ）
- [x] 修正をビルド・デプロイして最終確認

## トライアルフロー修正（2026-05-02）

- [x] Stripe createCheckoutSession の trial_period_days をサインアップ時のトライアル残り日数に変更
- [x] Checkout ページの表示文言を「有料プランへの移行（トライアル継続）」に統一
- [x] Billing ページのトライアル表示を「残り○日でプランを選択してください」に修正
- [x] ビルド・チェックポイント保存・デプロイ

## Stripe 購入フロー修正（2026-05-02）

- [x] Stripe line_items から non-recurring 初期費用を削除し、subscription_data.add_invoice_items に移動
- [x] trialDaysRemaining が 0 の場合は trial_period_days を設定しないよう修正
- [x] ビルド・チェックポイント保存・デプロイ

## Stripe 遷移バグ修正（2026-05-02）

- [ ] 非オーナーアカウントでプラン選択→Stripe決済ページに飛ばない問題を修正
