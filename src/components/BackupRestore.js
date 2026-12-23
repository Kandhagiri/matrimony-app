import React, { useState, useEffect } from 'react';
import {
  Paper,
  Button,
  Chip,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import { Backup, Restore, Delete, Refresh } from '@mui/icons-material';
import { NAVY_TEAL } from '../theme';

const BackupRestore = ({ onShowSnackbar, profileCount = 0 }) => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, action: null, backupPath: null });

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = async () => {
    try {
      const result = await window.electronAPI.listBackups();
      if (result.success) {
        // IPC handler returns { success: true, backups: [...] }
        const backupList = result.backups || result.data || [];
        setBackups(Array.isArray(backupList) ? backupList : []);
      } else {
        setBackups([]);
        if (result && !result.success) {
          onShowSnackbar(result.error || 'காப்புப்பிரதிகள் ஏற்ற முடியவில்லை', 'error');
        }
      }
    } catch (error) {
      console.error('Error loading backups:', error);
      setBackups([]);
      onShowSnackbar('பிழை: ' + (error.message || 'காப்புப்பிரதிகள் ஏற்ற முடியவில்லை'), 'error');
    }
  };

  const handleCreateBackup = async () => {
    setLoading(true);
    try {
      const result = await window.electronAPI.exportData();
      if (result.success) {
        const filename = result.filename || result.data?.filename || 'காப்புப்பிரதி';
        onShowSnackbar(
          `காப்புப்பிரதி வெற்றிகரமாக உருவாக்கப்பட்டது: ${filename}`,
          'success'
        );
        loadBackups();
      } else {
        onShowSnackbar(result.error || 'காப்புப்பிரதி உருவாக்க முடியவில்லை', 'error');
      }
    } catch (error) {
      onShowSnackbar('பிழை: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreBackup = async () => {
    try {
      const result = await window.electronAPI.selectBackupFile();
      if (result.success && result.filePath) {
        // IPC handler returns { success: true, filePath: '...' }
        setConfirmDialog({
          open: true,
          action: 'restore',
          backupPath: result.filePath,
        });
      } else if (result.success && result.filePaths && result.filePaths.length > 0) {
        // Fallback for array format
        setConfirmDialog({
          open: true,
          action: 'restore',
          backupPath: result.filePaths[0],
        });
      } else if (result.success && result.data) {
        // Another fallback
        setConfirmDialog({
          open: true,
          action: 'restore',
          backupPath: result.data,
        });
      } else if (!result.canceled) {
        onShowSnackbar('காப்புப்பிரதி கோப்பு தேர்ந்தெடுக்கப்படவில்லை', 'warning');
      }
    } catch (error) {
      onShowSnackbar('பிழை: ' + error.message, 'error');
    }
  };

  const handleConfirmRestore = async () => {
    setLoading(true);
    try {
      const result = await window.electronAPI.importData(confirmDialog.backupPath);
      if (result.success) {
        onShowSnackbar(
          'காப்புப்பிரதி மீட்டமைக்கப்பட்டது. தயவுசெய்து பயன்பாட்டை மீண்டும் திறக்கவும்.',
          'success'
        );
        setConfirmDialog({ open: false, action: null, backupPath: null });
      } else {
        onShowSnackbar(result.error || 'காப்புப்பிரதி மீட்டமைக்க முடியவில்லை', 'error');
      }
    } catch (error) {
      onShowSnackbar('பிழை: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBackup = async (filename) => {
    if (!window.confirm(`இந்த காப்புப்பிரதியை நீக்க விரும்புகிறீர்களா? ${filename}`)) {
      return;
    }

    try {
      const result = await window.electronAPI.deleteBackup(filename);
      if (result.success) {
        onShowSnackbar('காப்புப்பிரதி நீக்கப்பட்டது', 'success');
        loadBackups();
      } else {
        onShowSnackbar(result.error || 'காப்புப்பிரதி நீக்க முடியவில்லை', 'error');
      }
    } catch (error) {
      onShowSnackbar('பிழை: ' + error.message, 'error');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ta-IN') + ' ' + date.toLocaleTimeString('ta-IN');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
        <Box>
          <Typography variant="h4" className="tamil-heading">
            காப்புப்பிரதி / மீட்டமை
          </Typography>
          <Typography variant="body2" className="tamil-text">
            ஆஃப்லைன் SQLite தரவுத்தளம் மற்றும் புகைப்படங்களை ZIP கோப்பாக பாதுகாக்கவும்
          </Typography>
        </Box>
        <Button startIcon={<Refresh />} onClick={loadBackups} variant="outlined">
          புதுப்பி
        </Button>
      </Box>

      {/* Database Status Banner */}
      <Paper
        sx={{
          p: 2.5,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', md: 'center' },
          gap: 2,
          borderLeft: `4px solid ${NAVY_TEAL.accent}`,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
            <Chip
              size="small"
              label="தரவுத்தளம் ஆரோக்கியமாக உள்ளது"
              sx={{
                backgroundColor: NAVY_TEAL.successSoft,
                color: NAVY_TEAL.success,
                fontWeight: 700,
              }}
            />
            <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>
              SQLite • matrimony.db
            </Typography>
          </Box>
          <Typography variant="body1" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
            மொத்தம் {profileCount} சுயவிவரங்கள் • காப்புப்பிரதிகள்: {backups.length}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<Backup />}
            onClick={handleCreateBackup}
            disabled={loading}
          >
            காப்புப்பிரதி உருவாக்கு
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<Restore />}
            onClick={handleRestoreBackup}
            disabled={loading}
          >
            காப்புப்பிரதியை மீட்டமை
          </Button>
        </Box>
      </Paper>

      {/* Backup History Table */}
      <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
        <Box sx={{ px: 2.5, py: 1.75, borderBottom: `1px solid ${NAVY_TEAL.border}` }}>
          <Typography variant="h6" className="tamil-text">
            காப்புப்பிரதி பட்டியல்
          </Typography>
        </Box>
        <Table sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow>
              <TableCell>கோப்பு பெயர்</TableCell>
              <TableCell>அளவு</TableCell>
              <TableCell>உருவாக்கப்பட்ட தேதி</TableCell>
              <TableCell align="right">செயல்கள்</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!backups || backups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2">
                    காப்புப்பிரதிகள் இல்லை
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              backups.map((backup) => (
                <TableRow
                  key={backup.filename || backup.name || Math.random()}
                  sx={{ '&:last-child td': { borderBottom: 0 } }}
                >
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, color: NAVY_TEAL.primary }}>
                      {backup.filename || backup.name || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatFileSize(backup.size || 0)}</TableCell>
                  <TableCell>{backup.created ? formatDate(backup.created) : '-'}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteBackup(backup.filename || backup.name)}
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Confirm Restore Dialog */}
      <Dialog
        open={confirmDialog.open && confirmDialog.action === 'restore'}
        onClose={() => setConfirmDialog({ open: false, action: null, backupPath: null })}
      >
        <DialogTitle className="tamil-text">எச்சரிக்கை</DialogTitle>
        <DialogContent>
          <Typography className="tamil-text">
            இது தற்போதைய அனைத்து தரவையும் மாற்றும். நீங்கள் தொடர விரும்புகிறீர்களா?
            <br />
            <strong>குறிப்பு:</strong> பயன்பாட்டை கைமுறையாக மீண்டும் திறக்க வேண்டும்.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="outlined"
            onClick={() => setConfirmDialog({ open: false, action: null, backupPath: null })}
          >
            ரத்துசெய்
          </Button>
          <Button
            onClick={handleConfirmRestore}
            variant="contained"
            color="secondary"
          >
            மீட்டமை
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BackupRestore;



