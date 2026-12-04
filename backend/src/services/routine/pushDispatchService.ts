import webpush from '../../config/webPush.js';
import { PushSubscription } from '../../models/routine/PushSubscription.js';

export class PushDispatchService {
  // Save or update user browser push subscription
  static async subscribe(data: {
    userId: string;
    role: string;
    batchId?: string;
    section?: string;
    endpoint: string;
    keys: { p256dh: string; auth: string };
  }) {
    return PushSubscription.findOneAndUpdate(
      { endpoint: data.endpoint },
      data,
      { upsert: true, new: true }
    );
  }

  // Send Push Alert targeted only to a specific batch & section
  static async sendTargetedBatchAlert(
    batchId: string,
    section: string,
    payload: { title: string; body: string; url?: string }
  ) {
    const filter: any = { batchId };
    if (section && section !== 'ALL') {
      filter.$or = [{ section }, { section: null }];
    }

    const subscriptions = await PushSubscription.find(filter);
    console.log(`📡 Sending push alert to ${subscriptions.length} devices in Batch ${batchId} Section ${section}`);

    const notificationPayload = JSON.stringify({
      title: payload.title,
      body: payload.body,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      url: payload.url || '/',
    });

    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          notificationPayload
        );
      } catch (err: any) {
        // If subscription has expired or unsubscribed, remove from database
        if (err.statusCode === 410 || err.statusCode === 404) {
          await PushSubscription.findByIdAndDelete(sub._id);
        }
      }
    });

    await Promise.allSettled(sendPromises);
    return { sentCount: subscriptions.length };
  }

  // Broadcast Notice Push Alert to all subscribed mobile/app devices
  static async sendBroadcastNoticeAlert(payload: {
    title: string;
    body: string;
    url?: string;
  }) {
    const subscriptions = await PushSubscription.find({});
    if (subscriptions.length === 0) return { sentCount: 0 };

    const notificationPayload = JSON.stringify({
      title: payload.title,
      body: payload.body,
      icon: '/logo.png',
      badge: '/logo.png',
      url: payload.url || '/notices',
    });

    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          notificationPayload
        );
      } catch (err: any) {
        if (err.statusCode === 410 || err.statusCode === 404) {
          await PushSubscription.findByIdAndDelete(sub._id);
        }
      }
    });

    await Promise.allSettled(sendPromises);
    return { sentCount: subscriptions.length };
  }
}
