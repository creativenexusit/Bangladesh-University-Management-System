import { Request, Response } from 'express';
import { RoomAllocationService } from '../../services/infrastructure/roomAllocationService.js';
import { PushDispatchService } from '../../services/routine/pushDispatchService.js';

export class EmptyRoomController {
  static async getEmptyRooms(req: Request, res: Response): Promise<void> {
    try {
      const { dayOfWeek, timeSlot } = req.query;
      const result = await RoomAllocationService.getEmptyRooms(
        (dayOfWeek as string) || 'Sunday',
        (timeSlot as string) || '09:00 AM'
      );
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async subscribePush(req: Request, res: Response): Promise<void> {
    try {
      const sub = await PushDispatchService.subscribe(req.body);
      res.status(201).json({ success: true, message: 'Push notification subscribed successfully', subscription: sub });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
