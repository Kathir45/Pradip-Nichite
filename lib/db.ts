import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Task, Column } from '@/types';

interface KanbanDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: { 'by-column': string };
  };
  columns: {
    key: string;
    value: Column;
    indexes: { 'by-order': number };
  };
}

const DB_NAME = 'kanban-db';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<KanbanDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<KanbanDB>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<KanbanDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create tasks store
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('by-column', 'columnId');
      }

      // Create columns store
      if (!db.objectStoreNames.contains('columns')) {
        const columnStore = db.createObjectStore('columns', { keyPath: 'id' });
        columnStore.createIndex('by-order', 'order');
      }
    },
  });

  return dbInstance;
}

// Initialize default columns if they don't exist
export async function initializeDefaultColumns(): Promise<void> {
  const db = await getDB();
  const existingColumns = await db.getAll('columns');

  if (existingColumns.length === 0) {
    const defaultColumns: Column[] = [
      { id: 'todo', title: 'To Do', order: 0 },
      { id: 'in-progress', title: 'In Progress', order: 1 },
      { id: 'done', title: 'Done', order: 2 },
    ];

    const tx = db.transaction('columns', 'readwrite');
    await Promise.all(defaultColumns.map((col) => tx.store.add(col)));
    await tx.done;
  }
}

// Column operations
export async function getAllColumns(): Promise<Column[]> {
  const db = await getDB();
  const columns = await db.getAll('columns');
  return columns.sort((a, b) => a.order - b.order);
}

export async function addColumn(column: Column): Promise<void> {
  const db = await getDB();
  await db.add('columns', column);
}

export async function updateColumn(column: Column): Promise<void> {
  const db = await getDB();
  await db.put('columns', column);
}

export async function deleteColumn(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('columns', id);
}

// Task operations
export async function getAllTasks(): Promise<Task[]> {
  const db = await getDB();
  return await db.getAll('tasks');
}

export async function getTasksByColumn(columnId: string): Promise<Task[]> {
  const db = await getDB();
  const tasks = await db.getAllFromIndex('tasks', 'by-column', columnId);
  return tasks.sort((a, b) => a.order - b.order);
}

export async function addTask(task: Task): Promise<void> {
  const db = await getDB();
  await db.add('tasks', task);
}

export async function updateTask(task: Task): Promise<void> {
  const db = await getDB();
  await db.put('tasks', task);
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('tasks', id);
}

export async function updateMultipleTasks(tasks: Task[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('tasks', 'readwrite');
  await Promise.all(tasks.map((task) => tx.store.put(task)));
  await tx.done;
}
