import test from 'node:test';
import assert from 'node:assert/strict';

import { createModeTransitionAction, ACTION_TYPES } from '../static/js/app/actions.js';
import {
  deriveNotificationEvents,
  getCompletionEventForMode,
  NOTIFICATION_EVENTS,
  TIMER_MODES,
  TRANSITION_TRIGGERS,
} from '../static/js/core/notification_events.js';

test('Work完了時は作業完了イベントとモード切替イベントを返す', () => {
  const events = deriveNotificationEvents({
    previousMode: TIMER_MODES.WORK,
    nextMode: TIMER_MODES.SHORT_BREAK,
    trigger: TRANSITION_TRIGGERS.SESSION_COMPLETED,
  });

  assert.deepEqual(events, [
    NOTIFICATION_EVENTS.SESSION_WORK_COMPLETED,
    NOTIFICATION_EVENTS.MODE_SWITCHED,
  ]);
});

test('短休憩完了時は休憩完了イベントとモード切替イベントを返す', () => {
  const events = deriveNotificationEvents({
    previousMode: TIMER_MODES.SHORT_BREAK,
    nextMode: TIMER_MODES.WORK,
    trigger: TRANSITION_TRIGGERS.SESSION_COMPLETED,
  });

  assert.deepEqual(events, [
    NOTIFICATION_EVENTS.SESSION_BREAK_COMPLETED,
    NOTIFICATION_EVENTS.MODE_SWITCHED,
  ]);
});

test('長休憩完了時は長休憩完了イベントとモード切替イベントを返す', () => {
  const events = deriveNotificationEvents({
    previousMode: TIMER_MODES.LONG_BREAK,
    nextMode: TIMER_MODES.WORK,
    trigger: TRANSITION_TRIGGERS.SESSION_COMPLETED,
  });

  assert.deepEqual(events, [
    NOTIFICATION_EVENTS.SESSION_LONG_BREAK_COMPLETED,
    NOTIFICATION_EVENTS.MODE_SWITCHED,
  ]);
});

test('Break内の手動切替では MODE_SWITCHED を返さない', () => {
  const events = deriveNotificationEvents({
    previousMode: TIMER_MODES.SHORT_BREAK,
    nextMode: TIMER_MODES.LONG_BREAK,
    trigger: TRANSITION_TRIGGERS.MANUAL_SWITCH,
  });

  assert.deepEqual(events, []);
});

test('Work と Break の手動切替では MODE_SWITCHED を返す', () => {
  const events = deriveNotificationEvents({
    previousMode: TIMER_MODES.WORK,
    nextMode: TIMER_MODES.LONG_BREAK,
    trigger: TRANSITION_TRIGGERS.MANUAL_SWITCH,
  });

  assert.deepEqual(events, [NOTIFICATION_EVENTS.MODE_SWITCHED]);
});

test('Application層は通知イベントをActionに載せる', () => {
  const action = createModeTransitionAction({
    previousMode: TIMER_MODES.WORK,
    nextMode: TIMER_MODES.SHORT_BREAK,
    trigger: TRANSITION_TRIGGERS.SESSION_COMPLETED,
  });

  assert.equal(action.type, ACTION_TYPES.MODE_TRANSITION_APPLIED);
  assert.deepEqual(action.notificationEvents, [
    NOTIFICATION_EVENTS.SESSION_WORK_COMPLETED,
    NOTIFICATION_EVENTS.MODE_SWITCHED,
  ]);
});

test('モードごとの完了イベント種別を取得できる', () => {
  assert.equal(
    getCompletionEventForMode(TIMER_MODES.WORK),
    NOTIFICATION_EVENTS.SESSION_WORK_COMPLETED,
  );
  assert.equal(
    getCompletionEventForMode(TIMER_MODES.SHORT_BREAK),
    NOTIFICATION_EVENTS.SESSION_BREAK_COMPLETED,
  );
  assert.equal(
    getCompletionEventForMode(TIMER_MODES.LONG_BREAK),
    NOTIFICATION_EVENTS.SESSION_LONG_BREAK_COMPLETED,
  );
});

test('不正なモードはエラーにする', () => {
  assert.throws(
    () => deriveNotificationEvents({
      previousMode: 'Focus',
      nextMode: TIMER_MODES.WORK,
      trigger: TRANSITION_TRIGGERS.SESSION_COMPLETED,
    }),
    /previousMode must be a valid timer mode/,
  );
});