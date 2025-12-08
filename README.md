# Task Management Board (Kanban Style)

A modern, responsive Kanban-style task management board built with Next.js 15, TypeScript, Tailwind CSS, and dnd-kit.

## 🚀 Features

### Core Features
- ✅ **Multiple Columns**: Pre-configured with "To Do", "In Progress", and "Done" columns
- ✅ **Add Tasks**: Create new tasks with a title and description
- ✅ **Drag and Drop**: Smooth drag-and-drop functionality to move tasks between columns
- ✅ **Edit Tasks**: Inline editing for task title and description
- ✅ **Delete Tasks**: Remove tasks with a single click
- ✅ **Data Persistence**: All tasks are stored in IndexedDB and persist after page refresh
- ✅ **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices
- ✅ **Loading States**: Visual feedback when the board is loading
- ✅ **Empty States**: Helpful messages when columns are empty
- ✅ **Smooth Animations**: Beautiful transitions for drag-and-drop interactions
- ✅ **Task Count**: Each column displays the number of tasks it contains

## 🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Drag-Drop**: @dnd-kit (modern, accessible drag-and-drop)
- **Data Storage**: IndexedDB (via idb wrapper)
- **State Management**: React Hooks (useState, useEffect)

## 📦 Installation

1. Navigate to the project directory:
```bash
cd kanban-board
```

2. Install dependencies (already done):
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open your browser and visit:
```
http://localhost:3000
```

## 🎯 Usage

### Adding a Task
1. Click the **+** button in any column header
2. A new task will be created with default text "New Task"
3. The task will automatically enter edit mode

### Editing a Task
1. Hover over a task card to reveal the edit button
2. Click the **pencil icon** to edit
3. Modify the title and description
4. Click **Save** to confirm or **Cancel** to discard changes

### Deleting a Task
1. Hover over a task card
2. Click the **trash icon** to delete the task
3. The task will be removed immediately

### Moving Tasks
1. Click and hold on a task card
2. Drag it to another column or reorder within the same column
3. Release to drop the task in its new position
4. The position is automatically saved

## 📁 Project Structure

```
kanban-board/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx             # Home page (renders KanbanBoard)
│   └── globals.css          # Global styles
├── components/
│   ├── KanbanBoard.tsx      # Main board component with DnD context
│   ├── KanbanColumn.tsx     # Column component with droppable zone
│   └── TaskCard.tsx         # Task card with edit/delete functionality
├── lib/
│   └── db.ts                # IndexedDB utilities and functions
├── types/
│   └── index.ts             # TypeScript interfaces (Task, Column)
├── package.json             # Dependencies and scripts
└── README.md                # Project documentation
```

## 🏗️ Architecture Decisions

### Why IndexedDB?
- **Client-side storage**: No backend required for the MVP
- **Large capacity**: Can store much more data than localStorage
- **Structured data**: Better for complex queries and relationships
- **Async operations**: Non-blocking operations for better performance

### Why dnd-kit?
- **Modern**: Built for React hooks and modern React patterns
- **Accessible**: WCAG compliant with keyboard navigation support
- **Performant**: Uses transform for smooth animations
- **Flexible**: Easy to customize and extend
- **Well-maintained**: Active development and community support

### Why Next.js 15 App Router?
- **Server Components**: Better performance by default
- **Simplified routing**: File-based routing system
- **Built-in optimization**: Image optimization, font optimization
- **TypeScript support**: First-class TypeScript integration

## 🎨 Design Choices

### Color Scheme
- **Primary**: Blue gradient (professional and trustworthy)
- **Background**: Soft gradient from blue to indigo
- **Cards**: White with subtle shadows for depth
- **Text**: Gray scale for hierarchy and readability

### UX Patterns
- **Hover states**: Icons appear on hover to reduce visual clutter
- **Drag feedback**: Opacity changes and rotation during drag
- **Empty states**: Helpful messages with icons guide users
- **Inline editing**: Quick edits without modal interruptions
- **Task count badges**: Quick overview of workload per column

## 🚀 Future Enhancements

Potential features to add:
- **Task Priority**: Color-coded priority levels (high/medium/low)
- **Search & Filter**: Find tasks quickly by title or description
- **Dark Mode**: Toggle between light and dark themes
- **Custom Columns**: Add, edit, and delete columns dynamically
- **Due Dates**: Add deadlines to tasks with visual indicators
- **Tags**: Categorize tasks with custom tags
- **Backend Integration**: Sync with a REST API or GraphQL endpoint
- **Collaboration**: Multi-user support with real-time updates

## 📝 Code Explanation

### Key Components

#### KanbanBoard.tsx
- Main orchestrator component
- Manages global state (columns and tasks)
- Implements DnD context and sensors
- Handles CRUD operations with IndexedDB
- Coordinates drag-and-drop logic

#### KanbanColumn.tsx
- Represents a single column
- Uses `useDroppable` for drop zone
- Manages `SortableContext` for tasks
- Displays task count and empty states

#### TaskCard.tsx
- Individual task card component
- Uses `useSortable` for drag functionality
- Inline editing with local state
- Edit and delete button handlers

#### db.ts
- IndexedDB wrapper functions
- CRUD operations for tasks and columns
- Batch update for performance
- Automatic schema initialization

## 👤 Author

**Pradip Nichite**
- Internship Assignment
- Duration: 1-2 days (8-16 hours)

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS
