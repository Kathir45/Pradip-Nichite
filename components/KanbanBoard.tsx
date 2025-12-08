'use client';

import { useState, useEffect } from 'react';
import { Task, Column } from '@/types';
import KanbanColumn from './KanbanColumn';
import DarkModeToggle from './DarkModeToggle';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import {
  getAllColumns,
  getAllTasks,
  addTask,
  updateTask,
  deleteTask,
  updateMultipleTasks,
  initializeDefaultColumns,
} from '@/lib/db';

export default function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [mobileFilter, setMobileFilter] = useState<string>('all'); // 'all', 'todo', 'in-progress', 'done'

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Load data from IndexedDB
  useEffect(() => {
    async function loadData() {
      try {
        await initializeDefaultColumns();
        const [loadedColumns, loadedTasks] = await Promise.all([
          getAllColumns(),
          getAllTasks(),
        ]);
        setColumns(loadedColumns);
        setTasks(loadedTasks);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAddTask = async (columnId: string) => {
    const columnTasks = tasks.filter((t) => t.columnId === columnId);
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'New Task',
      description: '',
      columnId,
      order: columnTasks.length,
      createdAt: Date.now(),
      priority: 'medium',
    };

    try {
      await addTask(newTask);
      setTasks([...tasks, newTask]);
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const handleEditTask = async (updatedTask: Task) => {
    try {
      await updateTask(updatedTask);
      setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id);
      const deletedTask = tasks.find((t) => t.id === id);
      if (deletedTask) {
        const remainingTasks = tasks.filter((t) => t.id !== id);
        const columnTasks = remainingTasks.filter(
          (t) => t.columnId === deletedTask.columnId
        );
        
        // Reorder remaining tasks in the column
        const reorderedTasks = columnTasks.map((task, index) => ({
          ...task,
          order: index,
        }));

        if (reorderedTasks.length > 0) {
          await updateMultipleTasks(reorderedTasks);
        }

        setTasks(
          remainingTasks.map((task) => {
            const reordered = reorderedTasks.find((t) => t.id === task.id);
            return reordered || task;
          })
        );
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleMoveToColumn = async (taskId: string, targetColumnId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.columnId === targetColumnId) return;

    const targetColumnTasks = tasks.filter((t) => t.columnId === targetColumnId);
    const updatedTask = {
      ...task,
      columnId: targetColumnId,
      order: targetColumnTasks.length,
    };

    try {
      await updateTask(updatedTask);
      
      // Update local state
      const newTasks = tasks.map((t) => (t.id === taskId ? updatedTask : t));
      
      // Reorder tasks in the old column
      const oldColumnTasks = newTasks
        .filter((t) => t.columnId === task.columnId && t.id !== taskId)
        .sort((a, b) => a.order - b.order)
        .map((t, index) => ({ ...t, order: index }));

      if (oldColumnTasks.length > 0) {
        await updateMultipleTasks(oldColumnTasks);
      }

      setTasks(
        newTasks.map((t) => {
          const reordered = oldColumnTasks.find((ot) => ot.id === t.id);
          return reordered || t;
        })
      );
    } catch (error) {
      console.error('Failed to move task:', error);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeTask = tasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    // Check if we're dragging over a column or task
    const overColumn = columns.find((c) => c.id === overId);
    const overTask = tasks.find((t) => t.id === overId);
    
    const targetColumnId = overColumn ? overColumn.id : overTask?.columnId;
    
    if (!targetColumnId) return;
    
    // Only update if something actually changed
    if (activeTask.columnId === targetColumnId) {
      // Reordering within same column
      if (overTask) {
        setTasks((prevTasks) => {
          const columnTasks = prevTasks.filter(
            (t) => t.columnId === targetColumnId
          );
          const oldIndex = columnTasks.findIndex((t) => t.id === activeId);
          const newIndex = columnTasks.findIndex((t) => t.id === overId);

          if (oldIndex === newIndex || oldIndex === -1 || newIndex === -1) {
            return prevTasks;
          }

          const reordered = arrayMove(columnTasks, oldIndex, newIndex).map(
            (task, index) => ({ ...task, order: index })
          );

          return prevTasks.map((task) => {
            const updated = reordered.find((t) => t.id === task.id);
            return updated || task;
          });
        });
      }
    } else {
      // Moving to a different column
      setTasks((prevTasks) => {
        // Check if task is already in target column (prevent duplicate updates)
        const currentTask = prevTasks.find(t => t.id === activeId);
        if (currentTask?.columnId === targetColumnId) {
          return prevTasks;
        }

        const newColumnTasks = prevTasks.filter(
          (t) => t.columnId === targetColumnId
        );
        
        const updatedTasks = prevTasks.map((task) => {
          if (task.id === activeId) {
            return {
              ...task,
              columnId: targetColumnId,
              order: newColumnTasks.length,
            };
          }
          return task;
        });

        // Reorder tasks in the old column
        const oldColumnTasks = updatedTasks
          .filter((t) => t.columnId === activeTask.columnId && t.id !== activeId)
          .sort((a, b) => a.order - b.order)
          .map((task, index) => ({ ...task, order: index }));

        return updatedTasks.map((task) => {
          const reordered = oldColumnTasks.find((t) => t.id === task.id);
          return reordered || task;
        });
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    try {
      // Update all affected tasks in the database
      const tasksToUpdate = tasks.filter(
        (task) =>
          task.id === activeId ||
          task.columnId ===
            tasks.find((t) => t.id === activeId)?.columnId
      );
      await updateMultipleTasks(tasksToUpdate);
    } catch (error) {
      console.error('Failed to update task positions:', error);
      // Reload data from DB on error
      const loadedTasks = await getAllTasks();
      setTasks(loadedTasks);
    }
  };

  const handleDragCancel = () => {
    setActiveTask(null);
  };

  const getTasksByColumn = (columnId: string) => {
    return tasks
      .filter((task) => task.columnId === columnId)
      .sort((a, b) => a.order - b.order);
  };

  const getFilteredTasksByColumn = (columnId: string) => {
    const columnTasks = getTasksByColumn(columnId);
    if (!searchQuery.trim()) return columnTasks;
    
    const query = searchQuery.toLowerCase();
    return columnTasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
    );
  };

  const getVisibleColumns = () => {
    if (mobileFilter === 'all') return columns;
    return columns.filter(col => col.id === mobileFilter);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading your board...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Task Management Board
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Organize your tasks and boost productivity ✨
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-lg px-4 py-2 shadow-md">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{tasks.length}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Total Tasks</div>
                </div>
                <div className="w-px h-10 bg-gray-300 dark:bg-gray-600"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {tasks.filter(t => t.columnId === 'done').length}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Completed</div>
                </div>
              </div>
              <DarkModeToggle />
            </div>
          </div>
          
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 transition-colors"
            />
            <svg
              className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        
        {/* Mobile Column Filter */}
        <div className="md:hidden mt-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setMobileFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                mobileFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setMobileFilter('todo')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                mobileFilter === 'todo'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              To Do ({getTasksByColumn('todo').length})
            </button>
            <button
              onClick={() => setMobileFilter('in-progress')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                mobileFilter === 'in-progress'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              In Progress ({getTasksByColumn('in-progress').length})
            </button>
            <button
              onClick={() => setMobileFilter('done')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                mobileFilter === 'done'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              Completed ({getTasksByColumn('done').length})
            </button>
          </div>
        </div>
      </header>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="flex gap-6 overflow-x-auto pb-4 px-1">
            {getVisibleColumns().map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={getFilteredTasksByColumn(column.id)}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                editingTaskId={editingTaskId}
                setEditingTaskId={setEditingTaskId}
                onMoveToColumn={handleMoveToColumn}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="rotate-3 opacity-90">
                <TaskCard
                  task={activeTask}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  isEditing={false}
                  setIsEditing={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
