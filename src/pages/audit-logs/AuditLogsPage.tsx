import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Pagination,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  ExpandMore,
  History,
  FilterList,
  Refresh,
  Visibility,
} from '@mui/icons-material';
import { useAuditLogs } from '../../hooks/api/useAuditLogs';
import { type AuditLog } from '../../types';

const AuditLogRow: React.FC<{ log: AuditLog }> = ({ log }) => {
  const [expanded, setExpanded] = useState(false);

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'success';
      case 'update':
        return 'warning';
      case 'delete':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatJson = (data: any) => {
    if (!data) return 'N/A';
    return JSON.stringify(data, null, 2);
  };

  return (
    <TableRow>
      <TableCell>
        <Chip
          label={log.action}
          color={getActionColor(log.action) as any}
          size="small"
        />
      </TableCell>
      <TableCell>{log.entity}</TableCell>
      <TableCell>{log.entityId}</TableCell>
      <TableCell>{log.userId}</TableCell>
      <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
      <TableCell>
        <Tooltip title="View Details">
          <IconButton
            size="small"
            onClick={() => setExpanded(!expanded)}
          >
            <Visibility />
          </IconButton>
        </Tooltip>
      </TableCell>
      <TableCell colSpan={2}>
        <Accordion sx={{ width: '50vh'}} expanded={expanded} onChange={() => setExpanded(!expanded)}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="subtitle2">Details</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box display="flex" flexDirection="column" gap={2}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Old Data:
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    bgcolor: 'grey.100',
                    p: 1,
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    overflow: 'auto',
                    maxHeight: 200,
                  }}
                >
                  {formatJson(log.oldData)}
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  New Data:
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    bgcolor: 'grey.100',
                    p: 1,
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    overflow: 'auto',
                    maxHeight: 200,
                  }}
                >
                  {formatJson(log.newData)}
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Additional Info:
                </Typography>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Chip label={`IP: ${log.ipAddress}`} size="small" />
                  <Chip label={`User Agent: ${log.userAgent.substring(0, 50)}...`} size="small" />
                </Box>
              </Box>
            </Box>
          </AccordionDetails>
        </Accordion>
      </TableCell>
    </TableRow>
  );
};

export const AuditLogsPage: React.FC = () => {
  const [filters, setFilters] = useState({
    userId: '',
    entity: '',
    entityId: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  const { data: auditLogsData, isLoading, error } = useAuditLogs(filters);

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1, // Reset to first page when filters change
    }));
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setFilters(prev => ({
      ...prev,
      page: value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      userId: '',
      entity: '',
      entityId: '',
      startDate: '',
      endDate: '',
      page: 1,
    });
  };

  const handleRefresh = () => {
    // The query will automatically refetch due to React Query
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
        Failed to load audit logs. Please try again later.
      </Alert>
    );
  }

  const auditLogs = auditLogsData?.auditLogs || [];
  const totalPages = auditLogsData?.totalPages || 1;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Audit Logs
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Track all system activities and changes
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
        >
          Refresh
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" mb={2}>
            <FilterList sx={{ mr: 1 }} />
            <Typography variant="h6">Filters</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="User ID"
                value={filters.userId}
                onChange={(e) => handleFilterChange('userId', e.target.value)}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Entity</InputLabel>
                <Select
                  value={filters.entity}
                  label="Entity"
                  onChange={(e) => handleFilterChange('entity', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="User">User</MenuItem>
                  <MenuItem value="Workspace">Workspace</MenuItem>
                  <MenuItem value="Project">Project</MenuItem>
                  <MenuItem value="Task">Task</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="Entity ID"
                value={filters.entityId}
                onChange={(e) => handleFilterChange('entityId', e.target.value)}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  onClick={handleClearFilters}
                  size="small"
                >
                  Clear
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Results */}
      {auditLogs.length > 0 ? (
        <>
          <Card>
            <CardContent sx={{ p: 0 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Action</TableCell>
                      <TableCell>Entity</TableCell>
                      <TableCell>Entity ID</TableCell>
                      <TableCell>User ID</TableCell>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Details</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <AuditLogRow key={log.id} log={log} />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={totalPages}
                page={filters.page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </>
      ) : (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <History sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No audit logs found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your filters or check back later for new activity.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};
