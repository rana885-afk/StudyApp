// Common school and university subjects. Add more here if you need them.
export const KNOWN_SUBJECTS = [
  'math', 'mathematics', 'algebra', 'geometry', 'calculus', 'trigonometry', 'statistics',
  'physics', 'chemistry', 'biology', 'science', 'general science', 'organic chemistry',
  'english', 'arabic', 'french', 'german', 'spanish', 'italian', 'literature', 'grammar',
  'history', 'geography', 'social studies', 'civics', 'philosophy', 'psychology', 'sociology',
  'economics', 'accounting', 'business', 'management', 'marketing', 'finance', 'law',
  'computer science', 'programming', 'software engineering', 'data structures', 'algorithms',
  'databases', 'networks', 'operating systems', 'artificial intelligence', 'machine learning',
  'mobile development', 'web development', 'cybersecurity', 'electronics', 'electrical engineering',
  'mechanics', 'thermodynamics', 'linear algebra', 'discrete math', 'probability',
  'religion', 'islamic studies', 'art', 'music', 'drawing', 'physical education',
  'medicine', 'anatomy', 'physiology', 'pharmacology', 'nursing', 'dentistry',
  'architecture', 'astronomy', 'environmental science', 'political science',
];

export const isKnownSubject = (name) =>
  KNOWN_SUBJECTS.includes((name || '').trim().toLowerCase());