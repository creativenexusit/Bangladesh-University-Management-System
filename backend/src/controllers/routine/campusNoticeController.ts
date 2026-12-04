import { Request, Response } from 'express';
import { Notice } from '../../models/routine/Notice.js';
import { BusSchedule } from '../../models/routine/BusSchedule.js';
import { BusDriver } from '../../models/routine/BusDriver.js';
import { PushDispatchService } from '../../services/routine/pushDispatchService.js';

export class CampusNoticeController {
  // Notices
  static async getNotices(req: Request, res: Response): Promise<void> {
    try {
      const { category, departmentId } = req.query;
      const query: any = {};
      if (category) query.category = category;
      if (departmentId) query.departmentId = departmentId;

      const notices = await Notice.find(query).sort({ priority: -1, createdAt: -1 });
      res.status(200).json({ success: true, count: notices.length, notices });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async createNotice(req: Request, res: Response): Promise<void> {
    try {
      const notice = await Notice.create(req.body);
      // Fire-and-forget push notification to all subscribed mobile/app devices
      PushDispatchService.sendBroadcastNoticeAlert({
        title: `📢 ${notice.title || 'New Campus Notice'}`,
        body: notice.content ? String(notice.content).slice(0, 140) : 'Tap to view the latest notice.',
        url: '/notices',
      }).catch(() => {});
      res.status(201).json({ success: true, notice });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // ── Bus Schedules CRUD ────────────────────────────────────────────────────
  static async getBusSchedules(req: Request, res: Response): Promise<void> {
    try {
      const { dayGroup, direction, status } = req.query;
      const query: any = {};
      if (dayGroup && dayGroup !== 'ALL') query.dayGroup = dayGroup;
      if (direction && direction !== 'ALL') query.direction = direction;
      if (status && status !== 'ALL') query.status = status;

      const schedules = await BusSchedule.find(query).sort({ order: 1, departureTime: 1 });
      res.status(200).json({ success: true, count: schedules.length, schedules });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getBusScheduleById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const schedule = await BusSchedule.findById(id);
      if (!schedule) {
        res.status(404).json({ success: false, message: 'Bus schedule not found' });
        return;
      }
      res.status(200).json({ success: true, schedule });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async createBusSchedule(req: Request, res: Response): Promise<void> {
    try {
      const schedule = await BusSchedule.create(req.body);

      // Auto-save new driver to BusDriver collection if not exists
      if (schedule.driverName && schedule.driverPhone) {
        const existingDriver = await BusDriver.findOne({ phone: schedule.driverPhone.trim() });
        if (!existingDriver) {
          await BusDriver.create({
            name: schedule.driverName.trim(),
            phone: schedule.driverPhone.trim(),
            assignedBus: schedule.busNumber,
            status: 'ACTIVE',
          });
        }
      }

      res.status(201).json({ success: true, schedule });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async updateBusSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const schedule = await BusSchedule.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!schedule) {
        res.status(404).json({ success: false, message: 'Bus schedule not found' });
        return;
      }

      // Auto-save new driver to BusDriver collection if not exists
      if (schedule.driverName && schedule.driverPhone) {
        const existingDriver = await BusDriver.findOne({ phone: schedule.driverPhone.trim() });
        if (!existingDriver) {
          await BusDriver.create({
            name: schedule.driverName.trim(),
            phone: schedule.driverPhone.trim(),
            assignedBus: schedule.busNumber,
            status: 'ACTIVE',
          });
        }
      }

      res.status(200).json({ success: true, schedule });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteBusSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const schedule = await BusSchedule.findByIdAndDelete(id);
      if (!schedule) {
        res.status(404).json({ success: false, message: 'Bus schedule not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Bus schedule deleted successfully' });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  // ── Bus Drivers CRUD ──────────────────────────────────────────────────────
  static async getBusDrivers(req: Request, res: Response): Promise<void> {
    try {
      let drivers = await BusDriver.find().sort({ name: 1 });

      // If no drivers in collection yet, populate from existing BusSchedule records
      if (drivers.length === 0) {
        const schedules = await BusSchedule.find({ driverName: { $exists: true, $ne: '' } });
        const map = new Map<string, { name: string; phone: string; assignedBus?: string }>();
        for (const s of schedules) {
          if (s.driverPhone && !map.has(s.driverPhone.trim())) {
            map.set(s.driverPhone.trim(), {
              name: s.driverName.trim(),
              phone: s.driverPhone.trim(),
              assignedBus: s.busNumber,
            });
          }
        }
        if (map.size > 0) {
          const list = Array.from(map.values()).map(d => ({
            name: d.name,
            phone: d.phone,
            assignedBus: d.assignedBus,
            status: 'ACTIVE',
          }));
          await BusDriver.insertMany(list);
          drivers = await BusDriver.find().sort({ name: 1 });
        }
      }

      res.status(200).json({ success: true, count: drivers.length, drivers });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async createBusDriver(req: Request, res: Response): Promise<void> {
    try {
      const driver = await BusDriver.create(req.body);
      res.status(201).json({ success: true, driver });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async updateBusDriver(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const driver = await BusDriver.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!driver) {
        res.status(404).json({ success: false, message: 'Driver not found' });
        return;
      }
      res.status(200).json({ success: true, driver });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteBusDriver(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const driver = await BusDriver.findByIdAndDelete(id);
      if (!driver) {
        res.status(404).json({ success: false, message: 'Driver not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Driver deleted successfully' });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
