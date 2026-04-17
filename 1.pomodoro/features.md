# ポモドーロタイマー アプリ 実装機能一覧

## フロントエンド

### Core層（純粋関数・優先度：高）

- タイマー状態遷移：Idle / Running / Paused / Completed 間の遷移ロジック
- 残り時間計算：Date.now() 差分による経過時間計算（ドリフト対策込み）
- モード判定：Work → ShortBreak → LongBreak のサイクル判定
- 次モード決定：連続完了数に基づく次のモード算出

### Application層（状態管理）

- Store：現在の状態（モード・残り時間・サイクル数）の一元管理
- Actions：Start / Pause / Resume / Reset / Tick / Complete イベント処理
- タブ非アクティブ復帰補正：visibilitychange イベントで差分補正

### Presentation層（UI）

- タイマー表示：残り時間の MM:SS 表示
- 操作ボタン：開始・停止・リセット・モード切替
- モード表示：現在モードのビジュアル切り替え
- サイクル数表示：完了数インジケータ

### Infrastructure層

- Clock 抽象化：テスト用 FakeClock 注入可能な設計
- localStorage：設定・セッション状態の永続化（Phase 1）
- 音声通知：完了時の通知音再生
- ブラウザ通知：Web Notifications API 対応

## バックエンド（Flask）

### API エンドポイント

- GET /api/config：タイマー設定取得（Work / Break 時間）
- PUT /api/config：タイマー設定更新
- POST /api/sessions：完了セッションの記録
- GET /api/sessions/today：当日の完了数・合計時間の集計取得

### Service層

- 設定管理：バリデーション込みの設定更新サービス
- セッション登録：完了セッションの保存
- 日次集計：当日のポモドーロ完了数・作業時間の集計

### Repository層

- Phase 1：localStorage またはインメモリ
- Phase 2：SQLite への移行（スキーマ設計・マイグレーション）

## テスト

- ユニットテスト：Core層の状態遷移・時間計算・モード判定
- ユニットテスト：Service層のバリデーション・集計ロジック
- 統合テスト：Flask API と Service / Repository の接続
- E2E テスト：ブラウザ上での操作フロー全体

## 設定機能

- Work 時間・ShortBreak 時間・LongBreak 時間のカスタマイズ
- LongBreak に入るまでの連続回数設定
- 自動開始のオン / オフ設定
- 通知音のオン / オフ設定

## 将来的な拡張候補

- 日次・週次の実績グラフ表示
- タスク名入力とセッション紐付け
- 完了履歴一覧
- PWA 対応