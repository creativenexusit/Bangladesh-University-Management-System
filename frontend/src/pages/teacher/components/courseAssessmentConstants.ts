export interface CourseAssessmentItem {
  id: string;
  name: string;
  shortName: string;
  term: 'mid' | 'final';
  defaultMaxMarks: number;
}

export const getStudentAssessmentMark = (
  assignmentMarks: Record<string, number> | undefined,
  asgId: string
): number | undefined => {
  if (!assignmentMarks) return undefined;
  if (typeof assignmentMarks[asgId] === 'number') return assignmentMarks[asgId];
  if (asgId === 'ct1' && typeof assignmentMarks['c1'] === 'number') return assignmentMarks['c1'];
  if (asgId === 'ct2' && typeof assignmentMarks['c2'] === 'number') return assignmentMarks['c2'];
  if (asgId === 'presentation1' && typeof assignmentMarks['presentation'] === 'number') return assignmentMarks['presentation'];
  if (asgId === 'presentation2' && typeof assignmentMarks['presentation'] === 'number') return assignmentMarks['presentation'];
  if (asgId === 'class_performance' || asgId === 'class_performance1') {
    if (typeof assignmentMarks['class_performance'] === 'number') return assignmentMarks['class_performance'];
    if (typeof assignmentMarks['class_performance1'] === 'number') return assignmentMarks['class_performance1'];
    if (typeof assignmentMarks['class_assignment1'] === 'number') return assignmentMarks['class_assignment1'];
    if (typeof assignmentMarks['class_assignment'] === 'number') return assignmentMarks['class_assignment'];
  }
  if (asgId === 'class_performance2') {
    if (typeof assignmentMarks['class_performance2'] === 'number') return assignmentMarks['class_performance2'];
    if (typeof assignmentMarks['class_assignment2'] === 'number') return assignmentMarks['class_assignment2'];
  }
  if (asgId === 'viva1' || asgId === 'viva') {
    if (typeof assignmentMarks['viva1'] === 'number') return assignmentMarks['viva1'];
    if (typeof assignmentMarks['viva'] === 'number') return assignmentMarks['viva'];
  }
  if (asgId === 'viva2') {
    if (typeof assignmentMarks['viva2'] === 'number') return assignmentMarks['viva2'];
  }
  if (asgId === 'mid_exam' || asgId === 'mid') {
    if (typeof assignmentMarks['mid_exam'] === 'number') return assignmentMarks['mid_exam'];
    if (typeof assignmentMarks['mid-exam'] === 'number') return assignmentMarks['mid-exam'];
    if (typeof assignmentMarks['mid'] === 'number') return assignmentMarks['mid'];
    if (typeof assignmentMarks['midterm'] === 'number') return assignmentMarks['midterm'];
  }
  if (asgId === 'final_exam' || asgId === 'final') {
    if (typeof assignmentMarks['final_exam'] === 'number') return assignmentMarks['final_exam'];
    if (typeof assignmentMarks['final-exam'] === 'number') return assignmentMarks['final-exam'];
    if (typeof assignmentMarks['final'] === 'number') return assignmentMarks['final'];
  }
  if (asgId === 'assignment1' && typeof assignmentMarks['asg1'] === 'number') return assignmentMarks['asg1'];
  if (asgId === 'assignment2' && typeof assignmentMarks['asg2'] === 'number') return assignmentMarks['asg2'];

  const cleanAsgId = asgId.toLowerCase().replace(/[_-]/g, '');
  for (const k of Object.keys(assignmentMarks)) {
    if (k.toLowerCase().replace(/[_-]/g, '') === cleanAsgId && typeof assignmentMarks[k] === 'number') {
      return assignmentMarks[k];
    }
  }

  return undefined;
};

export const COURSE_TERM_ASSESSMENTS: CourseAssessmentItem[] = [
  // Mid Term Assessments
  { id: 'ct1', name: 'CT-1', shortName: 'CT-1', term: 'mid', defaultMaxMarks: 20 },
  { id: 'assignment1', name: 'Assignment-1', shortName: 'Asg-1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'presentation1', name: 'Presentation-1', shortName: 'Pres-1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'quiz1', name: 'Quiz-1', shortName: 'Quiz-1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'class_performance1', name: 'Class Performance-1', shortName: 'CP-1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'viva1', name: 'Viva-1', shortName: 'Viva-1', term: 'mid', defaultMaxMarks: 10 },
  { id: 'mid_exam', name: 'Mid Exam', shortName: 'Mid Exam', term: 'mid', defaultMaxMarks: 30 },

  // Final Term Assessments
  { id: 'ct2', name: 'CT-2', shortName: 'CT-2', term: 'final', defaultMaxMarks: 20 },
  { id: 'assignment2', name: 'Assignment-2', shortName: 'Asg-2', term: 'final', defaultMaxMarks: 10 },
  { id: 'presentation2', name: 'Presentation-2', shortName: 'Pres-2', term: 'final', defaultMaxMarks: 10 },
  { id: 'quiz2', name: 'Quiz-2', shortName: 'Quiz-2', term: 'final', defaultMaxMarks: 10 },
  { id: 'class_performance2', name: 'Class Performance-2', shortName: 'CP-2', term: 'final', defaultMaxMarks: 10 },
  { id: 'viva2', name: 'Viva-2', shortName: 'Viva-2', term: 'final', defaultMaxMarks: 10 },
  { id: 'final_exam', name: 'Final Exam', shortName: 'Final Exam', term: 'final', defaultMaxMarks: 40 },
];

