export const TIMER_MODES = Object.freeze({
  WORK: 'Work',
  SHORT_BREAK: 'ShortBreak',
  LONG_BREAK: 'LongBreak',
});

export const TRANSITION_TRIGGERS = Object.freeze({
  SESSION_COMPLETED: 'SESSION_COMPLETED',
  MANUAL_SWITCH: 'MANUAL_SWITCH',
  RESET: 'RESET',
});

export const NOTIFICATION_EVENTS = Object.freeze({
  SESSION_WORK_COMPLETED: 'SESSION_WORK_COMPLETED',
  SESSION_BREAK_COMPLETED: 'SESSION_BREAK_COMPLETED',
  SESSION_LONG_BREAK_COMPLETED: 'SESSION_LONG_BREAK_COMPLETED',
  MODE_SWITCHED: 'MODE_SWITCHED',
});

const BREAK_MODES = new Set([
  TIMER_MODES.SHORT_BREAK,
  TIMER_MODES.LONG_BREAK,
]);

function assertMode(mode, fieldName) {
  if (!Object.values(TIMER_MODES).includes(mode)) {
    throw new Error(`${fieldName} must be a valid timer mode.`);
  }
}

function assertTrigger(trigger) {
  if (!Object.values(TRANSITION_TRIGGERS).includes(trigger)) {
    throw new Error('trigger must be a valid transition trigger.');
  }
}

export function isBreakMode(mode) {
  assertMode(mode, 'mode');
  return BREAK_MODES.has(mode);
}

export function getCompletionEventForMode(mode) {
  assertMode(mode, 'mode');

  if (mode === TIMER_MODES.WORK) {
    return NOTIFICATION_EVENTS.SESSION_WORK_COMPLETED;
  }

  if (mode === TIMER_MODES.LONG_BREAK) {
    return NOTIFICATION_EVENTS.SESSION_LONG_BREAK_COMPLETED;
  }

  return NOTIFICATION_EVENTS.SESSION_BREAK_COMPLETED;
}

export function deriveNotificationEvents({ previousMode, nextMode, trigger }) {
  assertMode(previousMode, 'previousMode');
  assertMode(nextMode, 'nextMode');
  assertTrigger(trigger);

  const events = [];

  if (trigger === TRANSITION_TRIGGERS.SESSION_COMPLETED) {
    events.push(getCompletionEventForMode(previousMode));
  }

  if (previousMode !== nextMode && isBreakMode(previousMode) !== isBreakMode(nextMode)) {
    events.push(NOTIFICATION_EVENTS.MODE_SWITCHED);
  }

  return events;
}