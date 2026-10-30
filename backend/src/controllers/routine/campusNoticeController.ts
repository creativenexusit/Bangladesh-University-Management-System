import { Request, Response } from 'express';
import { Notice } from '../../models/routine/Notice.js';
import { BusSchedule } from '../../models/routine/BusSchedule.js';

export class CampusNoticeController {
  // Notices
  static async getNotices(req: Request, res: Response): Promise<void> {
    try {
      const { category, departmentId } = req.query;
      const filter: any = {};
      if (category) filter.category = category;
      if (departmentId) filter.departmentId = departmentId;

      const notices = await Notice.find(filter).sort({ createdAt: -1 });
      res.status(200).json({ success: true, count: notices.length, notices });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async createNotice(req: Request, res: Response): Promise<void> {
    try {
      const notice = await Notice.create(req.body);
      res.status(201).json({ success: true, notice });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // Bus Schedules
  static async getBusSchedules(req: Request, res: Response): Promise<void> {
    try {
      const schedules = await BusSchedule.find().sort({ departureTime: 1 });
      res.status(200).json({ success: true, count: schedules.length, schedules });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async createBusSchedule(req: Request, res: Response): Promise<void> {
    try {
      const schedule = await BusSchedule.create(req.body);
      res.status(201).json({ success: true, schedule });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
