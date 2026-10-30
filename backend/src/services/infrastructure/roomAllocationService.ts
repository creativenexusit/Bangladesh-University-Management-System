import { Room } from '../../models/infrastructure/Room.js';
import { ClassRoutine } from '../../models/routine/ClassRoutine.js';

export class RoomAllocationService {
  static async getAllRooms() {
    return Room.find().sort({ roomNumber: 1 });
  }

  static async createRoom(data: any) {
    return Room.create(data);
  }

  // Find currently empty rooms based on day and current time
  static async getEmptyRooms(dayOfWeek: string, timeSlot: string) {
    const occupiedRoutines = await ClassRoutine.find({
      dayOfWeek,
      startTime: timeSlot,
    }).select('roomId');

    const occupiedRoomIds = occupiedRoutines.map((r) => r.roomId);

    const emptyRooms = await Room.find({
      _id: { $nin: occupiedRoomIds },
      status: 'AVAILABLE',
    }).sort({ floor: 1, roomNumber: 1 });

    return {
      totalEmpty: emptyRooms.length,
      timeSlot,
      dayOfWeek,
      rooms: emptyRooms,
    };
  }
}
