# Pomodoro Webアプリ アーキテクチャ案

## 1. 目的

本ドキュメントは、Flask + HTML/CSS/JavaScriptで実装するPomodoroタイマーWebアプリのアーキテクチャ方針を整理したものです。  
主目的は次の2点です。

- UIモックに忠実に実装しつつ、段階的に機能拡張できること
- ユニットテストしやすい構造を最初から採用すること

## 2. 全体方針

- 初期構成は単一リポジトリ・単一プロセスのモノリス
- Flaskは薄く保ち、画面配信とAPI入出力を担当
- タイマーの中核ロジックはフロントエンドのCore層に集約
- 永続化は段階導入（Phase 1: localStorage、Phase 2: SQLite）

## 3. レイヤー構成

### 3.1 Frontend

- Presentation層
  - HTML/CSSによるUI構築
  - 画面イベント（開始/停止/リセット/モード切替）の受け付け
- Application層
  - 状態管理（Store）
  - Actionの受付とレンダリングトリガー
- Core層（テスト最重視）
  - タイマー状態遷移
  - 次モード判定（Work/ShortBreak/LongBreak）
  - 残り時間計算
  - すべて副作用なしの純粋関数で実装
- Infrastructure層
  - localStorageアクセス
  - 通知（音/ブラウザ通知）
  - 実時間取得（Clock実装）

### 3.2 Backend (Flask)

- Routing層
  - エンドポイント定義
  - リクエスト/レスポンスの変換
- UseCase/Service層
  - 設定更新
  - セッション完了登録
  - 日次集計
- Repository層
  - 永続化実装（初期は未使用または簡易）
  - 将来的にSQLite実装へ移行

## 4. 主要状態モデル

### 4.1 モード

- Work
- ShortBreak
- LongBreak

### 4.2 タイマー状態

- Idle
- Running
- Paused
- Completed

### 4.3 セッション状態

- 現在サイクル数
- 連続完了数
- 次モード判定に必要なカウンタ

## 5. 状態遷移と時間管理

### 5.1 ステートマシン方針

- 状態遷移は明示的な遷移表で管理
- 無効遷移はエラーまたは無視を仕様で固定
- 状態遷移関数は次の入力だけを受け取る
  - 現在状態
  - イベント（Start/Pause/Resume/Tick/Complete/Reset）
  - 現在時刻

### 5.2 時間ドリフト対策

- setIntervalの呼び出し回数を信頼しない
- Date.now差分で経過時間を計算
- タブ非アクティブ復帰時も差分で補正

## 6. API設計（初期案）

- GET /api/config
  - タイマー設定取得
- PUT /api/config
  - タイマー設定更新
- POST /api/sessions
  - 完了セッション記録
- GET /api/sessions/today
  - 当日の実績取得

## 7. 推奨ディレクトリ構成

```text
1.pomodoro/
  app.py
  api/
    routes.py
  services/
    session_service.py
  templates/
    base.html
    index.html
  static/
    css/
      app.css
    js/
      core/
        timer_core.js
        session_core.js
      app/
        store.js
        actions.js
        presenter.js
      infra/
        clock.js
        storage.js
        notifier.js
      ui/
        dom_renderer.js
        bind_events.js
```

## 8. テスト容易性を高める設計要点

### 8.1 必須改善ポイント

- タイマー中核ロジックを純粋関数化
- Clockを抽象化し、FakeClock注入を可能にする
- UIロジックとDOM操作を分離
- ストレージアクセスをポート化（Storageインターフェース）
- 通知機能をポート化（Notificationインターフェース）
- Flaskルートは薄く、UseCaseにロジック集約
- バリデーションを共通化して一箇所で検証

### 8.2 テストピラミッド

- ユニットテスト（最多）
  - Core層の状態遷移、時間計算、モード判定
- 統合テスト（中）
  - Flask APIとService/Repositoryの接続
- E2Eテスト（最少）
  - 開始→一時停止→再開→完了→休憩遷移

## 9. 具体的なテスト観点

- 状態遷移網羅
  - Idle/Running/Paused/Completedの全遷移
- 時間補正
  - 非アクティブ復帰時の差分反映
- バリデーション境界値
  - 最小値/最大値/無効値/欠損値
- セッション計算
  - 長休憩サイクル判定
- API異常系
  - 4xx/5xx時のレスポンス契約

## 10. 実装フェーズ

### Phase 1: MVP

- 画面配信 + フロント完結タイマー
- 設定はlocalStorage保存
- Core層ユニットテストを優先実装

### Phase 2: データ永続化

- SQLite導入
- セッション履歴の保存と日次集計API
- API統合テスト追加

### Phase 3: 拡張

- 認証導入（必要時）
- ユーザー単位の設定/履歴管理
- 端末間同期

## 11. 非機能要件（初期）

- 可用性
  - ブラウザ単体でも動作継続（最低限機能）
- 性能
  - 1秒更新で必要最小限のDOM再描画
- 保守性
  - 副作用境界の明確化
  - 各層の責務分離
- 観測性
  - 設定変更、セッション完了、エラーをログ化

## 12. 採用判断の理由

- Flaskを薄くすることで、UIとロジックの変更影響範囲を限定できる
- Core層の純粋関数化でユニットテストが高速かつ安定する
- 時刻/保存/通知を抽象化することで、外部要因に依存しないテストが可能になる
- Phase分割により、初期開発速度と将来拡張性を両立できる
