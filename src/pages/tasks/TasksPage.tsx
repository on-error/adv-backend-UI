import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Breadcrumbs,
  Link,
  Paper,
  List,
  ListItem,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Person,
  Schedule,
  Edit,
  Delete,
  CheckCircle,
  RadioButtonUnchecked,
  PlayArrow,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useTasks,
  useCreateTask,
  useUpdateTaskStatus,
  useDeleteTask,
} from '../../hooks/api/useTasks';
import { useProject } from '../../hooks/api/useProjects';
import { useNotification } from '../../contexts/NotificationContext';
import { type Task } from '../../types';

const taskSchema = z.object({
  title: z.string().min(1, 'Task title is required'),
  description: z.string().optional(),
  assignedTo: z.string().min(1, 'Assignee is required'),
  dueDate: z.string().optional(),
});

type TaskForm = z.infer<typeof taskSchema>;

const SortableTaskCard: React.FC<{
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}> = ({ task, onEdit, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.9 : 1,
    boxShadow: isDragging
      ? '0 8px 24px rgba(0,0,0,0.15)'
      : '0 1px 3px rgba(0,0,0,0.08)',
    transformOrigin: 'center',
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'TODO':
        return <RadioButtonUnchecked />;
      case 'IN_PROGRESS':
        return <PlayArrow />;
      case 'COMPLETED':
        return <CheckCircle />;
      default:
        return <RadioButtonUnchecked />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'TODO':
        return 'default';
      case 'IN_PROGRESS':
        return 'warning';
      case 'COMPLETED':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      sx={{
        mb: 2,
        cursor: 'grab',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        transition: 'box-shadow 120ms ease, transform 120ms ease',
        '&:active': {
          cursor: 'grabbing',
        },
      }}
    >
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={1}
        >
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
            {task.title}
          </Typography>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Box>

        {task.description && (
          <Typography variant="body2" color="text.secondary" mb={2}>
            {task.description}
          </Typography>
        )}

        <Box display="flex" alignItems="center" mb={1}>
          <Chip
            icon={getStatusIcon(task.taskStatus)}
            label={task.taskStatus.replace('_', ' ')}
            color={getStatusColor(task.taskStatus) as any}
            size="small"
          />
        </Box>

        {task.assignee && (
          <Box display="flex" alignItems="center" mb={1}>
            <Person sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {task.assignee.name}
            </Typography>
          </Box>
        )}

        {task.dueDate && (
          <Box display="flex" alignItems="center">
            <Schedule sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {new Date(task.dueDate).toLocaleDateString()}
            </Typography>
          </Box>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              onEdit(task);
              handleMenuClose();
            }}
          >
            <Edit sx={{ mr: 1 }} />
            Edit Task
          </MenuItem>
          <MenuItem
            onClick={() => {
              onDelete(task.id);
              handleMenuClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <Delete sx={{ mr: 1 }} />
            Delete Task
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
};

const KanbanColumn: React.FC<{
  title: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  status: string;
}> = ({ title, tasks, onEdit, onDelete, status }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <Paper
      ref={setNodeRef}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '70vh',
        p: 0,
        borderRadius: 2,
        backgroundColor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
      }}
    >
      <Box sx={{
        px: 2,
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(180deg, rgba(0,0,0,0.04), transparent)'
      }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <Chip label={tasks.length} size="small" color={tasks.length ? 'primary' : 'default'} />
      </Box>

      <Box sx={{ p: 2, flex: 1, overflowY: 'auto', bgcolor: isOver ? 'action.hover' : 'transparent', transition: 'background-color 120ms ease' }}>
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <List sx={{ m: 0 }}>
            {tasks.map((task) => (
              <ListItem key={task.id} sx={{ p: 0, mb: 1.5 }}>
                <SortableTaskCard
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </ListItem>
            ))}
          </List>
          {tasks.length === 0 && (
            <Box
              sx={{
                border: '2px dashed',
                borderColor: isOver ? 'primary.main' : 'divider',
                borderRadius: 2,
                color: 'text.secondary',
                p: 3,
                textAlign: 'center',
              }}
            >
              Drop tasks here
            </Box>
          )}
        </SortableContext>
      </Box>
    </Paper>
  );
};

export const TasksPage: React.FC = () => {
  const { workspaceId, projectId } = useParams<{
    workspaceId: string;
    projectId: string;
  }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const { data: tasks, isLoading, error } = useTasks(projectId || '');
  const { data: project } = useProject(projectId || '');
  const createTaskMutation = useCreateTask();
  const updateTaskStatusMutation = useUpdateTaskStatus();
  const deleteTaskMutation = useDeleteTask();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<TaskForm>({
    resolver: zodResolver(taskSchema),
  });

  const handleCreateTask = async (data: TaskForm) => {
    if (!projectId || !workspaceId) return;

    try {
      await createTaskMutation.mutateAsync({
        ...data,
        projectId,
        workspaceId,
      });
      setCreateDialogOpen(false);
      reset();
      showSuccess('Task created successfully');
    } catch (error: any) {
      showError(error.message || 'Failed to create task');
    }
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setValue('title', task.title);
    setValue('description', task.description || '');
    setValue('assignedTo', task.assignedTo);
    setValue(
      'dueDate',
      task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    );
    setEditDialogOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!projectId) return;

    try {
      await deleteTaskMutation.mutateAsync({ taskId, projectId });
      showSuccess('Task deleted successfully');
    } catch (error: any) {
      showError(error.message || 'Failed to delete task');
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks?.find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    console.log('ACTIVE', active);
    console.log('OVER', over);
    setActiveTask(null);

    if (!over || !workspaceId) return;

    const task = tasks?.find((t) => t.id === active.id);
    if (!task) return;

    // Determine new status based on which column the task was dropped in
    let newStatus: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';

    // If dropped over a column container, over.id will be the column id
    const overId = String(over.id);
    if (
      overId === 'TODO' ||
      overId === 'IN_PROGRESS' ||
      overId === 'COMPLETED'
    ) {
      newStatus = overId;
    } else {
      // Dropped over another task: infer by that task's current status
      const targetTask = tasks?.find((t) => t.id === overId);
      if (!targetTask) return;
      newStatus = targetTask.taskStatus as 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
    }
    console.log('NEW STATUS', newStatus);

    if (task.taskStatus === newStatus) return;

    try {
      await updateTaskStatusMutation.mutateAsync({
        taskId: task.id,
        status: newStatus,
        workspaceId,
        projectId: task.projectId,
      });
      showSuccess('Task status updated');
    } catch (error: any) {
      showError(error.message || 'Failed to update task status');
    }
  };

  const todoTasks = tasks?.filter((task) => task.taskStatus === 'TODO') || [];
  const inProgressTasks =
    tasks?.filter((task) => task.taskStatus === 'IN_PROGRESS') || [];
  const completedTasks =
    tasks?.filter((task) => task.taskStatus === 'COMPLETED') || [];

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Failed to load tasks. Please try again later.
      </Alert>
    );
  }

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link
          component="button"
          variant="body2"
          onClick={() => navigate('/workspaces')}
          sx={{ textDecoration: 'none' }}
        >
          Workspaces
        </Link>
        <Link
          component="button"
          variant="body2"
          onClick={() => navigate(`/workspaces/${workspaceId}/projects`)}
          sx={{ textDecoration: 'none' }}
        >
          Projects
        </Link>
        <Typography color="text.primary">Tasks</Typography>
      </Breadcrumbs>

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            {project?.name || 'Tasks'}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and track your project tasks
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Task
        </Button>
      </Box>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <KanbanColumn
              title="To Do"
              tasks={todoTasks}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              status="TODO"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <KanbanColumn
              title="In Progress"
              tasks={inProgressTasks}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              status="IN_PROGRESS"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <KanbanColumn
              title="Completed"
              tasks={completedTasks}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              status="COMPLETED"
            />
          </Grid>
        </Grid>

        <DragOverlay>
          {activeTask ? (
            <SortableTaskCard
              task={activeTask}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Create Task Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Task</DialogTitle>
        <form onSubmit={handleSubmit(handleCreateTask)}>
          <DialogContent>
            <TextField
              {...register('title')}
              autoFocus
              margin="dense"
              label="Task Title"
              fullWidth
              variant="outlined"
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            <TextField
              {...register('description')}
              margin="dense"
              label="Description"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              error={!!errors.description}
              helperText={errors.description?.message}
            />
            <TextField
              {...register('assignedTo')}
              margin="dense"
              label="Assigned To (User ID)"
              fullWidth
              variant="outlined"
              error={!!errors.assignedTo}
              helperText={errors.assignedTo?.message}
            />
            <TextField
              {...register('dueDate')}
              margin="dense"
              label="Due Date"
              type="date"
              fullWidth
              variant="outlined"
              InputLabelProps={{ shrink: true }}
              error={!!errors.dueDate}
              helperText={errors.dueDate?.message}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createTaskMutation.isPending}
            >
              {createTaskMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Task</DialogTitle>
        <form
          onSubmit={handleSubmit(() => {
            // TODO: Implement update task mutation
            setEditDialogOpen(false);
          })}
        >
          <DialogContent>
            <TextField
              {...register('title')}
              autoFocus
              margin="dense"
              label="Task Title"
              fullWidth
              variant="outlined"
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            <TextField
              {...register('description')}
              margin="dense"
              label="Description"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              error={!!errors.description}
              helperText={errors.description?.message}
            />
            <TextField
              {...register('assignedTo')}
              margin="dense"
              label="Assigned To (User ID)"
              fullWidth
              variant="outlined"
              error={!!errors.assignedTo}
              helperText={errors.assignedTo?.message}
            />
            <TextField
              {...register('dueDate')}
              margin="dense"
              label="Due Date"
              type="date"
              fullWidth
              variant="outlined"
              InputLabelProps={{ shrink: true }}
              error={!!errors.dueDate}
              helperText={errors.dueDate?.message}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Update
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};
