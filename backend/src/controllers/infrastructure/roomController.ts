import { Request, Response } from 'express';
import { RoomAllocationService } from '../../services/infrastructure/roomAllocationService.js';
import { Room } from '../../models/infrastructure/Room.js';

export class RoomController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const rooms = await RoomAllocationService.getAllRooms();
      res.status(200).json({ success: true, count: rooms.length, rooms });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { roomNumber, roomCode, title, floor, building, buildingName, capacity, type, roomType, department, facilities, status, notes } = req.body;
      const code = (roomNumber || roomCode || '').trim();
      if (!code) {
        res.status(400).json({ success: false, message: 'Room number/code is required' });
        return;
      }
      const existing = await Room.findOne({ roomNumber: code });
      if (existing) {
        res.status(400).json({ success: false, message: `Room with code ${code} already exists` });
        return;
      }
      const room = await Room.create({
        roomNumber: code,
        roomCode: code,
        title: title || code,
        floor: floor || 'Level-1',
        building: building || buildingName || 'Main Academic Building',
        buildingName: buildingName || building || 'Main Academic Building',
        capacity: Number(capacity) || 60,
        type: type || roomType || 'Classroom',
        roomType: roomType || type || 'Classroom',
        department: department || 'Central Pool',
        facilities: Array.isArray(facilities) ? facilities : [],
        status: status || 'Available',
        notes: notes || '',
      });
      res.status(201).json({ success: true, room });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { roomNumber, roomCode, title, floor, building, buildingName, capacity, type, roomType, department, facilities, status, notes } = req.body;
      const code = roomNumber || roomCode;
      const updateData: any = {};
      if (code) {
        updateData.roomNumber = code.trim();
        updateData.roomCode = code.trim();
      }
      if (title !== undefined) updateData.title = title;
      if (floor !== undefined) updateData.floor = floor;
      if (building !== undefined) updateData.building = building;
      if (buildingName !== undefined) updateData.buildingName = buildingName;
      if (capacity !== undefined) updateData.capacity = Number(capacity);
      if (type !== undefined) updateData.type = type;
      if (roomType !== undefined) updateData.roomType = roomType;
      if (department !== undefined) updateData.department = department;
      if (facilities !== undefined) updateData.facilities = facilities;
      if (status !== undefined) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes;

      const room = await Room.findByIdAndUpdate(id, updateData, { new: true });
      if (!room) {
        res.status(404).json({ success: false, message: 'Room not found' });
        return;
      }
      res.status(200).json({ success: true, room });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const room = await Room.findByIdAndDelete(id);
      if (!room) {
        res.status(404).json({ success: false, message: 'Room not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Room deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getEmptyRooms(req: Request, res: Response): Promise<void> {
    try {
      const { dayOfWeek, timeSlot } = req.query;
      if (!dayOfWeek || !timeSlot) {
        res.status(400).json({ success: false, message: 'dayOfWeek and timeSlot query parameters required' });
        return;
      }
      const result = await RoomAllocationService.getEmptyRooms(
        dayOfWeek as string,
        timeSlot as string
      );
      res.status(200).json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
