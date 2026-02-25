import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface SessionTimes {
  morning: string;
  noon: string;
  evening: string;
}

const slotMessages = {
  morning: {
    title: 'Morning Dump',
    body: 'Zeit fuer deinen Morgendump!',
  },
  noon: {
    title: 'Midday Dump',
    body: 'Mittagspause \u2013 Zeit fuer deinen Dump!',
  },
  evening: {
    title: 'Evening Dump',
    body: 'Abenddump \u2013 Lass den Tag los!',
  },
} as const;

export async function scheduleAllDailyNotifications(times: SessionTimes) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const slots = ['morning', 'noon', 'evening'] as const;

  for (const slot of slots) {
    const [hour, minute] = times[slot].split(':').map(Number);
    const msg = slotMessages[slot];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: msg.title,
        body: msg.body,
        data: { slot },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}
