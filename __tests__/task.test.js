import { createTask, PRIORITIES } from '../src/models/Task';

describe('createTask', () => {
  test('trims text fields and starts as not completed', () => {
    const task = createTask({ title: '  Math homework  ', subject: ' Math ', notes: ' chapter 3 ' });
    expect(task.title).toBe('Math homework');
    expect(task.subject).toBe('Math');
    expect(task.notes).toBe('chapter 3');
    expect(task.completed).toBe(false);
  });

  test('uses default values when fields are missing', () => {
    const task = createTask({ title: 'Read' });
    expect(task.priority).toBe('Medium');
    expect(task.dueDate).toBe('');
    expect(task.subject).toBe('');
  });

  test('creates an id and a creation date', () => {
    const task = createTask({ title: 'Read' });
    expect(typeof task.id).toBe('string');
    expect(task.id.length).toBeGreaterThan(0);
    expect(Number.isNaN(Date.parse(task.createdAt))).toBe(false);
  });

  test('exposes the three priorities', () => {
    expect(PRIORITIES).toEqual(['Low', 'Medium', 'High']);
  });
});