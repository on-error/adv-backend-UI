import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Pagination,
  Divider,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Notifications,
  MarkAsUnread,
  Delete,
  MoreVert,
  CheckCircle,
  Email,
} from '@mui/icons-material';
import { useNotifications, useMarkNotificationAsRead, useDeleteNotification, useMarkAllAsRead } from '../../hooks/api/useNotifications';
import { useNotification } from '../../contexts/NotificationContext';

const NotificationItem: React.FC<{
  notification: any;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}> = ({ notification, onMarkAsRead, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = () => {
    onMarkAsRead(notification.id);
    handleMenuClose();
  };

  const handleDelete = () => {
    onDelete(notification.id);
    handleMenuClose();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'EMAIL':
        return <Email />;
      default:
        return <Notifications />;
    }
  };

  const getNotificationColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'primary';
      case 'SENT':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <>
      <ListItem
        sx={{
          bgcolor: notification.status === 'PENDING' ? 'action.hover' : 'transparent',
          borderRadius: 1,
          mb: 1,
        }}
      >
        <Box sx={{ mr: 2 }}>
          {getNotificationIcon(notification.type)}
        </Box>
        <ListItemText
          primary={
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="subtitle1">
                {notification.payload?.title || 'Notification'}
              </Typography>
              <Chip
                label={notification.status}
                color={getNotificationColor(notification.status) as any}
                size="small"
              />
            </Box>
          }
          secondary={
            <Box>
              <Typography variant="body2" color="text.secondary">
                {notification.payload?.message || 'No message'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(notification.createdAt).toLocaleString()}
              </Typography>
            </Box>
          }
        />
        <ListItemSecondaryAction>
          <IconButton
            edge="end"
            aria-label="more"
            onClick={handleMenuOpen}
          >
            <MoreVert />
          </IconButton>
        </ListItemSecondaryAction>
      </ListItem>
      <Divider />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {notification.status === 'PENDING' && (
          <MenuItem onClick={handleMarkAsRead}>
            <CheckCircle sx={{ mr: 1 }} />
            Mark as Read
          </MenuItem>
        )}
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </>
  );
};

export const NotificationsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const { showSuccess, showError } = useNotification();
  
  const { data: notificationsData, isLoading, error } = useNotifications(page, 10);
  const markAsReadMutation = useMarkNotificationAsRead();
  const deleteNotificationMutation = useDeleteNotification();
  const markAllAsReadMutation = useMarkAllAsRead();

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsReadMutation.mutateAsync(notificationId);
      showSuccess('Notification marked as read');
    } catch (error: any) {
      showError(error.message || 'Failed to mark notification as read');
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await deleteNotificationMutation.mutateAsync(notificationId);
      showSuccess('Notification deleted');
    } catch (error: any) {
      showError(error.message || 'Failed to delete notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation.mutateAsync();
      showSuccess('All notifications marked as read');
    } catch (error: any) {
      showError(error.message || 'Failed to mark all notifications as read');
    }
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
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
        Failed to load notifications. Please try again later.
      </Alert>
    );
  }

  const notifications = notificationsData?.notifications || [];
  const totalPages = Math.ceil((notificationsData?.total || 0) / 10);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Notifications
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Stay updated with your project activities
          </Typography>
        </Box>
        {notifications.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<MarkAsUnread />}
            onClick={handleMarkAllAsRead}
            disabled={markAllAsReadMutation.isPending}
          >
            Mark All as Read
          </Button>
        )}
      </Box>

      {notifications.length > 0 ? (
        <>
          <Card>
            <CardContent sx={{ p: 0 }}>
              <List>
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={handleMarkAsRead}
                    onDelete={handleDelete}
                  />
                ))}
              </List>
            </CardContent>
          </Card>

          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </>
      ) : (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Notifications sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No notifications
            </Typography>
            <Typography variant="body2" color="text.secondary">
              You're all caught up! New notifications will appear here.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};
