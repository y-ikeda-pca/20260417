import { deriveNotificationEvents } from '../core/notification_events.js';

export const ACTION_TYPES = Object.freeze({
  MODE_TRANSITION_APPLIED: 'MODE_TRANSITION_APPLIED',
});

export function createModeTransitionAction(transition) {
  const notificationEvents = deriveNotificationEvents(transition);

  return {
    type: ACTION_TYPES.MODE_TRANSITION_APPLIED,
    payload: transition,
    notificationEvents,
  };
}