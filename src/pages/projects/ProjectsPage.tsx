import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
} from '@mui/material';
import {
  Add,
  MoreVert,
  Folder,
  Assignment,
  People,
  Edit,
  Delete,
  NavigateNext,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProjects, useCreateProject, useDeleteProject } from '../../hooks/api/useProjects';
import { useNotification } from '../../contexts/NotificationContext';

const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
});

type ProjectForm = z.infer<typeof projectSchema>;

export const ProjectsPage: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const { data: projects, isLoading, error } = useProjects(workspaceId || '');
  const createProjectMutation = useCreateProject();
  const deleteProjectMutation = useDeleteProject();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
  });

  const handleCreateProject = async (data: ProjectForm) => {
    if (!workspaceId) return;
    
    try {
      await createProjectMutation.mutateAsync({
        ...data,
        workspaceId,
      });
      setCreateDialogOpen(false);
      reset();
      showSuccess('Project created successfully');
    } catch (error: any) {
      showError(error.message || 'Failed to create project');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!workspaceId) return;
    
    try {
      await deleteProjectMutation.mutateAsync({ projectId, workspaceId });
      handleMenuClose();
      showSuccess('Project deleted successfully');
    } catch (error: any) {
      showError(error.message || 'Failed to delete project');
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, projectId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedProject(projectId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProject(null);
  };

  const handleViewTasks = (projectId: string) => {
    navigate(`/workspaces/${workspaceId}/projects/${projectId}/tasks`);
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Failed to load projects. Please try again later.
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
        <Typography color="text.primary">Projects</Typography>
      </Breadcrumbs>

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Projects
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your projects and track progress
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Project
        </Button>
      </Box>

      {projects && projects.length > 0 ? (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center">
                      <Folder sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="h6">{project.name}</Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, project.id)}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>
                  
                  {project.description && (
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      {project.description}
                    </Typography>
                  )}
                  
                  <Box mb={2}>
                    <Chip
                      label={project.status}
                      color={project.status === 'ACTIVE' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>

                  <Box display="flex" alignItems="center" mb={2}>
                    <Assignment sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {project.tasks?.length || 0} tasks
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </Typography>

                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => handleViewTasks(project.id)}
                    endIcon={<NavigateNext />}
                  >
                    View Tasks
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Folder sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No projects yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Create your first project to start organizing your work
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Create Your First Project
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create Project Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Project</DialogTitle>
        <form onSubmit={handleSubmit(handleCreateProject)}>
          <DialogContent>
            <TextField
              {...register('name')}
              autoFocus
              margin="dense"
              label="Project Name"
              fullWidth
              variant="outlined"
              error={!!errors.name}
              helperText={errors.name?.message}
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
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={createProjectMutation.isPending}>
              {createProjectMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Project Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          if (selectedProject) {
            handleViewTasks(selectedProject);
          }
          handleMenuClose();
        }}>
          <Assignment sx={{ mr: 1 }} />
          View Tasks
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Edit sx={{ mr: 1 }} />
          Edit Project
        </MenuItem>
        <MenuItem 
          onClick={() => selectedProject && handleDeleteProject(selectedProject)}
          sx={{ color: 'error.main' }}
        >
          <Delete sx={{ mr: 1 }} />
          Delete Project
        </MenuItem>
      </Menu>
    </Box>
  );
};
