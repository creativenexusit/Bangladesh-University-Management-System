import { SemesterConfig } from '../../models/infrastructure/SemesterConfig.js';

export class SemesterService {
  static async getConfig(departmentId: string) {
    let config = await SemesterConfig.findOne({ departmentId });
    if (!config) {
      config = await SemesterConfig.create({
        departmentId,
        systemType: 'BI_SEMESTER',
        totalSemesters: 8,
        currentActiveSemester: 1,
        currentTerm: 'Spring',
        academicYear: '2026-2027',
      });
    }
    return config;
  }

  static async updateConfig(
    departmentId: string,
    data: {
      systemType?: 'BI_SEMESTER' | 'TRI_SEMESTER';
      currentActiveSemester?: number;
      currentTerm?: 'Spring' | 'Summer' | 'Fall';
      academicYear?: string;
      isRegistrationOpen?: boolean;
    }
  ) {
    let config = await SemesterConfig.findOne({ departmentId });
    if (!config) {
      config = new SemesterConfig({ departmentId, ...data });
    } else {
      Object.assign(config, data);
    }
    await config.save();
    return config;
  }
}
