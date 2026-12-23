import React, { useState } from 'react';
import {
  Box,
  Button,
  Drawer,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Add,
  Assessment,
  Backup,
  Home,
  Keyboard,
  Menu as MenuIcon,
  Print,
  Search,
  Storage,
} from '@mui/icons-material';
import { NAVY_TEAL } from '../theme';

const SIDEBAR_WIDTH = 248;

const AppLayout = ({ currentPage, profileReturnPage = 'main', profileCount = 0, onNavigate, children }) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeNav =
    currentPage === 'view' || currentPage === 'edit'
      ? profileReturnPage === 'search'
        ? 'search'
        : 'main'
      : currentPage;

  const navItems = [
    { id: 'main', label: 'முகப்பு', icon: <Home fontSize="small" /> },
    { id: 'search', label: 'தேடல்', icon: <Search fontSize="small" />, badge: profileCount },
    { id: 'report', label: 'வருடாந்திர பட்டியல்', icon: <Assessment fontSize="small" /> },
    { id: 'address', label: 'முகவரி அச்சிடு', icon: <Print fontSize="small" /> },
    { id: 'backup', label: 'காப்புப்பிரதி', icon: <Backup fontSize="small" /> },
  ];

  const handleNavClick = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  const sidebarContent = (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: NAVY_TEAL.sidebar,
        color: NAVY_TEAL.sidebarText,
      }}
    >
      <Box sx={{ p: 2.25 }}>
        {/* Brand Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.95rem',
              backgroundColor: NAVY_TEAL.sidebarActive,
              border: `1px solid ${NAVY_TEAL.accent}`,
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            தச
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              className="tamil-text"
              sx={{ color: '#FFFFFF', fontWeight: 700, lineHeight: 1.25 }}
              noWrap
            >
              தஞ்சாவூர் சங்கம்
            </Typography>
            <Typography
              variant="caption"
              className="tamil-text"
              sx={{ color: NAVY_TEAL.sidebarMuted, display: 'block' }}
              noWrap
            >
              திருமண மேலாண்மை
            </Typography>
          </Box>
        </Box>

        {/* Primary Teal CTA */}
        <Button
          fullWidth
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleNavClick('new')}
          className="tamil-text"
          sx={{
            mb: 2.5,
            py: 1.15,
            fontSize: '0.92rem',
            fontWeight: 700,
            borderRadius: 2,
            backgroundColor: NAVY_TEAL.accent,
            color: '#FFFFFF',
            '&:hover': {
              backgroundColor: NAVY_TEAL.accentHover,
            },
          }}
        >
          புதிய பதிவு
        </Button>

        {/* Navigation Links */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <Box
                key={item.id}
                component="button"
                type="button"
                onClick={() => handleNavClick(item.id)}
                data-testid={`nav-${item.id}`}
                sx={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.25,
                  px: 1.5,
                  py: 1.15,
                  border: 'none',
                  borderLeft: `3px solid ${isActive ? NAVY_TEAL.accent : 'transparent'}`,
                  borderRadius: '0 8px 8px 0',
                  backgroundColor: isActive ? NAVY_TEAL.sidebarActive : 'transparent',
                  color: isActive ? '#FFFFFF' : NAVY_TEAL.sidebarText,
                  fontFamily: 'inherit',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color 0.15s ease',
                  '&:hover': {
                    backgroundColor: isActive ? NAVY_TEAL.sidebarActive : NAVY_TEAL.sidebarHover,
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', opacity: isActive ? 1 : 0.85 }}>{item.icon}</Box>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.label}
                  </span>
                </Box>
                {item.badge !== undefined && (
                  <Box
                    component="span"
                    sx={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      px: 0.9,
                      py: 0.2,
                      borderRadius: 999,
                      backgroundColor: 'rgba(255, 255, 255, 0.16)',
                      color: '#FFFFFF',
                      flexShrink: 0,
                    }}
                  >
                    {item.badge}
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Sidebar Footer Status */}
      <Box
        sx={{
          p: 2,
          borderTop: `1px solid ${NAVY_TEAL.sidebarBorder}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.25,
            py: 0.9,
            borderRadius: 2,
            backgroundColor: NAVY_TEAL.sidebarHover,
          }}
        >
          <Storage sx={{ fontSize: 16, color: '#5EEAD4' }} />
          <Typography variant="caption" className="tamil-text" sx={{ color: NAVY_TEAL.sidebarText, fontWeight: 600 }}>
            ஆஃப்லைன் • SQLite
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 0.75 }}>
          <Keyboard sx={{ fontSize: 15, color: NAVY_TEAL.sidebarMuted }} />
          <Typography variant="caption" className="tamil-text" sx={{ color: NAVY_TEAL.sidebarMuted }}>
            Alt+T தமிழ் தட்டச்சு
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: NAVY_TEAL.canvas }}>
      {/* Desktop Fixed Sidebar */}
      {isDesktop && (
        <Box
          className="no-print"
          sx={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            position: 'sticky',
            top: 0,
            height: '100vh',
          }}
        >
          {sidebarContent}
        </Box>
      )}

      {/* Mobile Drawer */}
      {!isDesktop && (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          PaperProps={{ sx: { border: 'none', borderRadius: 0, backgroundColor: NAVY_TEAL.sidebar } }}
        >
          {sidebarContent}
        </Drawer>
      )}

      {/* Main Content Area */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Mobile Header Bar */}
        {!isDesktop && (
          <Box
            className="no-print"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1.25,
              backgroundColor: NAVY_TEAL.sidebar,
              color: '#FFFFFF',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton onClick={() => setMobileOpen(true)} sx={{ color: '#FFFFFF' }} size="small">
                <MenuIcon />
              </IconButton>
              <Typography variant="subtitle1" className="tamil-text" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                தஞ்சாவூர் சங்கம்
              </Typography>
            </Box>
            <Button
              size="small"
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleNavClick('new')}
              sx={{
                backgroundColor: NAVY_TEAL.accent,
                '&:hover': { backgroundColor: NAVY_TEAL.accentHover },
              }}
            >
              புதிய பதிவு
            </Button>
          </Box>
        )}

        <Box
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: 1360,
            mx: 'auto',
            p: { xs: 2, md: 3 },
            minWidth: 0,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
