import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAnalytics, useWorkspaceMetrics } from '../../hooks/api/useMetrics';
import { useWorkspaces } from '../../hooks/api/useWorkspaces';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const MetricCard: React.FC<{
  title: string;
  value: number | string;
  subtitle?: string;
  color?: string;
}> = ({ title, value, subtitle, color = 'primary.main' }) => (
  <Card>
    <CardContent>
      <Typography color="textSecondary" gutterBottom variant="h6">
        {title}
      </Typography>
      <Typography variant="h4" component="div" color={color}>
        {value}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

export const AnalyticsPage: React.FC = () => {
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>('');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  const { data: workspaces } = useWorkspaces();
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useAnalytics(
    selectedWorkspace || undefined,
    dateRange
  );
  const { data: workspaceMetrics, isLoading: metricsLoading } = useWorkspaceMetrics(
    selectedWorkspace || ''
  );

  const handleWorkspaceChange = (workspaceId: string) => {
    setSelectedWorkspace(workspaceId);
  };

  const handleDateRangeChange = (field: 'start' | 'end', value: string) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Sample data for charts (replace with real data from API)
  const dailyActiveUsersData = [
    { date: '2024-01-01', users: 120 },
    { date: '2024-01-02', users: 135 },
    { date: '2024-01-03', users: 98 },
    { date: '2024-01-04', users: 156 },
    { date: '2024-01-05', users: 142 },
    { date: '2024-01-06', users: 178 },
    { date: '2024-01-07', users: 165 },
  ];

  const projectActivityData = [
    { name: 'Jan', projects: 12, tasks: 45 },
    { name: 'Feb', projects: 18, tasks: 67 },
    { name: 'Mar', projects: 15, tasks: 52 },
    { name: 'Apr', projects: 22, tasks: 89 },
    { name: 'May', projects: 19, tasks: 73 },
    { name: 'Jun', projects: 25, tasks: 98 },
  ];

  const taskStatusData = [
    { name: 'Completed', value: 45, color: '#00C49F' },
    { name: 'In Progress', value: 30, color: '#FFBB28' },
    { name: 'To Do', value: 25, color: '#FF8042' },
  ];

  if (analyticsLoading || metricsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (analyticsError) {
    return (
      <Alert severity="error">
        Failed to load analytics data. Please try again later.
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Insights and metrics for your projects
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Workspace</InputLabel>
                <Select
                  value={selectedWorkspace}
                  label="Workspace"
                  onChange={(e) => handleWorkspaceChange(e.target.value)}
                >
                  <MenuItem value="">All Workspaces</MenuItem>
                  {workspaces?.map((workspace) => (
                    <MenuItem key={workspace.id} value={workspace.id}>
                      {workspace.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={dateRange.start}
                onChange={(e) => handleDateRangeChange('start', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                value={dateRange.end}
                onChange={(e) => handleDateRangeChange('end', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button variant="contained" fullWidth>
                Apply Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Projects"
            value={workspaceMetrics?.totalProjects || 0}
            subtitle="Across all workspaces"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Users"
            value={workspaceMetrics?.activeUsers || 0}
            subtitle="Currently active"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Pending Tasks"
            value={workspaceMetrics?.pendingTasks || 0}
            subtitle="Awaiting completion"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Completion Rate"
            value={`${workspaceMetrics?.taskCompletionRate || 0}%`}
            subtitle="Task completion rate"
            color="success.main"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Daily Active Users */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Daily Active Users
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyActiveUsersData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="users"
                    stroke="#8884d8"
                    strokeWidth={2}
                    name="Active Users"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Project Activity */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Project Activity
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={projectActivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="projects" fill="#8884d8" name="Projects" />
                  <Bar dataKey="tasks" fill="#82ca9d" name="Tasks" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Task Status Distribution */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Task Status Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {taskStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Workspace Performance */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Workspace Performance
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={projectActivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="projects"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                    name="Projects"
                  />
                  <Area
                    type="monotone"
                    dataKey="tasks"
                    stackId="1"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    name="Tasks"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
