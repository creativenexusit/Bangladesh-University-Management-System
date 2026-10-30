import fs from 'fs';
import path from 'path';

const filePath = 'd:/CreativeNexusIt/Production Level/DailyCampus/frontend/src/features/admin/adminEntityStore.ts';
let content = fs.readFileSync(filePath, 'utf-8');

const roomsDeclaration = `export const INITIAL_ROOMS: CampusRoomItem[] = [
  // ─── Level-1 (18 Rooms) ──────────────────────────────────────────────────
  { id: 'room_1001_cse', roomCode: '1001 CSE', title: '1001 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1002_cse', roomCode: '1002 CSE', title: '1002 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1003_cse', roomCode: '1003 CSE', title: '1003 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1004_cse', roomCode: '1004 CSE', title: '1004 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1005_cse', roomCode: '1005 CSE', title: '1005 CSE Classroom', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'CSE', status: 'Available', notes: 'Core CSE Hall' },
  { id: 'room_1006', roomCode: '1006', title: 'Room 1006', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1007', roomCode: '1007', title: 'Room 1007', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1008', roomCode: '1008', title: 'Room 1008', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1009', roomCode: '1009', title: 'Room 1009', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1010', roomCode: '1010', title: 'Room 1010', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1011', roomCode: '1011', title: 'Room 1011', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1012', roomCode: '1012', title: 'Room 1012', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_1013', roomCode: '1013', title: 'Room 1013', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_plab_02', roomCode: 'P.Lab-02', title: 'Pharmacy Lab 02', building: 'Main Academic Building', floor: 'Level-1', type: 'Lab', capacity: 45, facilities: ['Lab Equipment', 'Air Conditioner', 'Wi-Fi'], department: 'PHARM', status: 'Available' },
  { id: 'room_1014', roomCode: '1014', title: 'Room 1014', building: 'Main Academic Building', floor: 'Level-1', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_plab_06', roomCode: 'P.Lab-06', title: 'Pharmacy Lab 06', building: 'Main Academic Building', floor: 'Level-1', type: 'Lab', capacity: 45, facilities: ['Lab Equipment', 'Air Conditioner', 'Wi-Fi'], department: 'PHARM', status: 'Available' },
  { id: 'room_eee_l1', roomCode: 'EEE.L-1', title: 'EEE Lab 1', building: 'Main Academic Building', floor: 'Level-1', type: 'Electronics Lab', capacity: 45, facilities: ['Oscilloscopes', 'Circuit Trainers', 'Air Conditioner'], department: 'EEE', status: 'Available' },
  { id: 'room_eee_l2', roomCode: 'EEE.L-2', title: 'EEE Lab 2', building: 'Main Academic Building', floor: 'Level-1', type: 'Electronics Lab', capacity: 45, facilities: ['Oscilloscopes', 'Circuit Trainers', 'Air Conditioner'], department: 'EEE', status: 'Available' },

  // ─── Level-2 (6 Rooms) ──────────────────────────────────────────────────
  { id: 'room_101_bus', roomCode: '101-BUS', title: '101 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_102_bus', roomCode: '102-BUS', title: '102 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_103_bus', roomCode: '103-BUS', title: '103 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_104_bus', roomCode: '104-BUS', title: '104 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_105_bus', roomCode: '105-BUS', title: '105 Business Administration', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 65, facilities: ['Projector', 'Air Conditioner', 'Smart Board'], department: 'BBA', status: 'Available' },
  { id: 'room_106', roomCode: '106', title: 'Room 106', building: 'Main Academic Building', floor: 'Level-2', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },

  // ─── Level-3 (9 Rooms) ──────────────────────────────────────────────────
  { id: 'room_201_moot', roomCode: '201 Moot Court', title: '201 Moot Court Room', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 75, facilities: ['Moot Court Setup', 'Sound System', 'Air Conditioner'], department: 'LAW', status: 'Available' },
  { id: 'room_202', roomCode: '202', title: 'Room 202', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_203', roomCode: '203', title: 'Room 203', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_204', roomCode: '204', title: 'Room 204', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_205', roomCode: '205', title: 'Room 205', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_206', roomCode: '206', title: 'Room 206', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_207', roomCode: '207', title: 'Room 207', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_208', roomCode: '208', title: 'Room 208', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
  { id: 'room_209', roomCode: '209', title: 'Room 209', building: 'Main Academic Building', floor: 'Level-3', type: 'Classroom', capacity: 60, facilities: ['Projector', 'Air Conditioner', 'Wi-Fi'], department: 'Central Pool', status: 'Available' },
];`;

const startIndex = content.indexOf('export const INITIAL_ROOMS: CampusRoomItem[] = [');
const endIndex = content.indexOf('export const INITIAL_TEACHERS: TeacherFacultyItem[] = [');

if (startIndex !== -1 && endIndex !== -1) {
  content = content.slice(0, startIndex) + roomsDeclaration + '\n\n// Default Teachers & Faculty\n' + content.slice(endIndex);
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log('Successfully updated INITIAL_ROOMS in adminEntityStore.ts');
} else {
  console.error('Could not find start or end index:', { startIndex, endIndex });
  process.exit(1);
}
