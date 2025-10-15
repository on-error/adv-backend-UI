import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Business,
  Assignment,
  CheckCircle,
  TrendingUp,
  Person,
  Schedule,
} from '@mui/icons-material';
import { useWorkspaces } from '../../hooks/api/useWorkspaces';
import { useDashboardStats } from '../../hooks/api/useMetrics';
import { useAuditLogs } from '../../hooks/api/useAuditLogs';

const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <Card>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="h6">
            {title}
          </Typography>
          <Typography variant="h4" component="div">
            {value}
          </Typography>
        </Box>
        <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const ActivityItem: React.FC<{
  action: string;
  entity: string;
  timestamp: string;
  user: string;
}> = ({ action, entity, timestamp, user }) => (
  <ListItem>
    <ListItemIcon>
      <Schedule fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={`${action} ${entity}`}
      secondary={`${user} • ${new Date(timestamp).toLocaleString()}`}
    />
  </ListItem>
);

export const DashboardPage: React.FC = () => {
  const { data: workspaces, isLoading: workspacesLoading, error: workspacesError } = useWorkspaces();
  const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats();
  const { data: auditLogs, isLoading: logsLoading } = useAuditLogs({ limit: 5 });

  console.log('stats', stats);

  if (workspacesLoading || statsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (workspacesError || statsError) {
    return (
      <Alert severity="error">
        Failed to load dashboard data. Please try again later.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Welcome back! Here's what's happening with your projects.
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Projects"
            value={stats?.activeProjects || 0}
            icon={<Business />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Tasks"
            value={stats?.pendingTasks || 0}
            icon={<Assignment />}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Completed Today"
            value={stats?.completedToday || 0}
            icon={<CheckCircle />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Workspaces"
            value={stats?.totalWorkspaces || 0}
            icon={<TrendingUp />}
            color="info.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Workspaces */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Your Workspaces
              </Typography>
              {workspaces && workspaces.length > 0 ? (
                <List>
                  {workspaces.slice(0, 5).map((workspace) => (
                    <React.Fragment key={workspace.id}>
                      <ListItem>
                        <ListItemIcon>
                          <Business />
                        </ListItemIcon>
                        <ListItemText
                          primary={workspace.name}
                          secondary={`Created ${new Date(workspace.createdAt).toLocaleDateString()}`}
                        />
                        <Chip
                          label={workspace.status}
                          color={workspace.status === 'ACTIVE' ? 'success' : 'default'}
                          size="small"
                        />
                      </ListItem>
                      <Divider />
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  No workspaces found. Create your first workspace to get started.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              {logsLoading ? (
                <Box display="flex" justifyContent="center" p={2}>
                  <CircularProgress size={24} />
                </Box>
              ) : auditLogs && auditLogs.auditLogs.length > 0 ? (
                <List>
                  {auditLogs.auditLogs.map((log) => (
                    <ActivityItem
                      key={log.id}
                      action={log.action}
                      entity={log.entity}
                      timestamp={log.createdAt}
                      user={log.userId}
                    />
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  No recent activity to show.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
