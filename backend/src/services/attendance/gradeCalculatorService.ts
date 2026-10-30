export interface UGCGradeResult {
  letterGrade: 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'D' | 'F';
  gradePoint: number;
}

export class GradeCalculatorService {
  // UGC Bangladesh Standard Grading Scale
  static calculateUGCGrade(totalMarks: number): UGCGradeResult {
    if (totalMarks >= 80) return { letterGrade: 'A+', gradePoint: 4.0 };
    if (totalMarks >= 75) return { letterGrade: 'A', gradePoint: 3.75 };
    if (totalMarks >= 70) return { letterGrade: 'A-', gradePoint: 3.5 };
    if (totalMarks >= 65) return { letterGrade: 'B+', gradePoint: 3.25 };
    if (totalMarks >= 60) return { letterGrade: 'B', gradePoint: 3.0 };
    if (totalMarks >= 55) return { letterGrade: 'B-', gradePoint: 2.75 };
    if (totalMarks >= 50) return { letterGrade: 'C+', gradePoint: 2.5 };
    if (totalMarks >= 45) return { letterGrade: 'C', gradePoint: 2.25 };
    if (totalMarks >= 40) return { letterGrade: 'D', gradePoint: 2.0 };
    return { letterGrade: 'F', gradePoint: 0.0 };
  }

  // Calculate semester CGPA
  static calculateGPA(courses: Array<{ credit: number; gradePoint: number }>): number {
    let totalCredits = 0;
    let weightedPoints = 0;

    courses.forEach((c) => {
      totalCredits += c.credit;
      weightedPoints += c.credit * c.gradePoint;
    });

    if (totalCredits === 0) return 0;
    return Number((weightedPoints / totalCredits).toFixed(2));
  }
}
