import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Business,
  People,
  Assignment,
  Email,
  Delete,
  Edit,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWorkspaces, useCreateWorkspace, useInviteToWorkspace } from '../../hooks/api/useWorkspaces';
import { useNotification } from '../../contexts/NotificationContext';

const createWorkspaceSchema = z.object({
  name: z.string().min(1, 'Workspace name is required'),
});

const inviteSchema = z.object({
  email: z.string().email('Invalid email'),
});

type CreateWorkspaceForm = z.infer<typeof createWorkspaceSchema>;
type InviteForm = z.infer<typeof inviteSchema>;

export const WorkspacesPage: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const { data: workspaces, isLoading, error } = useWorkspaces();
  const createWorkspaceMutation = useCreateWorkspace();
  const inviteMutation = useInviteToWorkspace();

  const {
    register: registerCreate,
    handleSubmit: handleCreateSubmit,
    formState: { errors: createErrors },
    reset: resetCreate,
  } = useForm<CreateWorkspaceForm>({
    resolver: zodResolver(createWorkspaceSchema),
  });

  const {
    register: registerInvite,
    handleSubmit: handleInviteSubmit,
    formState: { errors: inviteErrors },
    reset: resetInvite,
  } = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
  });

  const handleCreateWorkspace = async (data: CreateWorkspaceForm) => {
    try {
      await createWorkspaceMutation.mutateAsync(data);
      setCreateDialogOpen(false);
      resetCreate();
      showSuccess('Workspace created successfully');
    } catch (error: any) {
      showError(error.message || 'Failed to create workspace');
    }
  };

  const handleInviteUser = async (data: InviteForm) => {
    if (!selectedWorkspace) return;
    
    try {
      await inviteMutation.mutateAsync({
        workspaceId: selectedWorkspace,
        email: data.email,
      });
      setInviteDialogOpen(false);
      resetInvite();
      showSuccess('Invitation sent successfully');
    } catch (error: any) {
      showError(error.message || 'Failed to send invitation');
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, workspaceId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedWorkspace(workspaceId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedWorkspace(null);
  };

  const handleInviteClick = () => {
    setInviteDialogOpen(true);
    handleMenuClose();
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
        Failed to load workspaces. Please try again later.
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Workspaces
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your workspaces and collaborate with your team
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Workspace
        </Button>
      </Box>

      {workspaces && workspaces.length > 0 ? (
        <Grid container spacing={3}>
          {workspaces.map((workspace) => (
            <Grid item xs={12} sm={6} md={4} key={workspace.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center">
                      <Business sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="h6">{workspace.name}</Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, workspace.id)}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>
                  
                  <Box mb={2}>
                    <Chip
                      label={workspace.status}
                      color={workspace.status === 'ACTIVE' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Created {new Date(workspace.createdAt).toLocaleDateString()}
                  </Typography>

                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => navigate(`/workspaces/${workspace.id}/projects`)}
                  >
                    View Projects
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Business sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No workspaces yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Create your first workspace to start collaborating with your team
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Create Your First Workspace
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create Workspace Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Workspace</DialogTitle>
        <form onSubmit={handleCreateSubmit(handleCreateWorkspace)}>
          <DialogContent>
            <TextField
              {...registerCreate('name')}
              autoFocus
              margin="dense"
              label="Workspace Name"
              fullWidth
              variant="outlined"
              error={!!createErrors.name}
              helperText={createErrors.name?.message}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={createWorkspaceMutation.isPending}>
              {createWorkspaceMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Invite User Dialog */}
      <Dialog open={inviteDialogOpen} onClose={() => setInviteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Invite User to Workspace</DialogTitle>
        <form onSubmit={handleInviteSubmit(handleInviteUser)}>
          <DialogContent>
            <TextField
              {...registerInvite('email')}
              autoFocus
              margin="dense"
              label="Email Address"
              type="email"
              fullWidth
              variant="outlined"
              error={!!inviteErrors.email}
              helperText={inviteErrors.email?.message}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={inviteMutation.isPending}>
              {inviteMutation.isPending ? 'Sending...' : 'Send Invitation'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Workspace Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleInviteClick}>
          <Email sx={{ mr: 1 }} />
          Invite Member
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Edit sx={{ mr: 1 }} />
          Edit Workspace
        </MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          Delete Workspace
        </MenuItem>
      </Menu>
    </Box>
  );
};
