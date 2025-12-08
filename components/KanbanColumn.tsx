'use client';

import { useState } from 'react';
import { Task, Column } from '@/types';
import TaskCard from './TaskCard';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  onAddTask: (columnId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  editingTaskId: string | null;
  setEditingTaskId: (id: string | null) => void;
  onMoveToColumn: (taskId: string, columnId: string) => void;
}

export default function KanbanColumn({
  column,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  editingTaskId,
  setEditingTaskId,
  onMoveToColumn,
}: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  });

  const taskIds = tasks.map((task) => task.id);

  return (
    <div className="flex flex-col bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-lg p-4 w-full md:min-w-[300px] md:max-w-[350px] flex-shrink-0 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-300 dark:border-gray-600">
        <h2 className="font-bold text-gray-800 dark:text-gray-100 text-lg">
          {column.title}
          <span className="ml-2 text-sm text-gray-500 dark:text-gray-400 font-normal bg-white dark:bg-gray-700 px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </h2>
        <button
          onClick={() => onAddTask(column.id)}
          className="p-1.5 text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:scale-105"
          title="Add task"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto min-h-[200px]"
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="text-center text-gray-400 dark:text-gray-500 py-12 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 transition-colors">
              <svg
                className="w-16 h-16 mx-auto mb-3 opacity-40"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <p className="text-sm font-medium">No tasks yet</p>
              <p className="text-xs mt-1">Click + to add your first task</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                isEditing={editingTaskId === task.id}
                setIsEditing={(editing) => setEditingTaskId(editing ? task.id : null)}
                onMoveToColumn={onMoveToColumn}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}
