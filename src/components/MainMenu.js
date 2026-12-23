import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  InputAdornment,
  Paper,
  Typography,
} from '@mui/material';
import {
  Add,
  Assessment,
  Backup,
  CheckCircleOutline,
  FavoriteBorder,
  PeopleOutline,
  Print,
  Search,
  Wc,
} from '@mui/icons-material';
import { NAVY_TEAL } from '../theme';
import { calculateAge } from '../utils/dateUtils';
import TranslatableTextField from './TranslatableTextField';

const parsePhotos = (photos) => {
  if (Array.isArray(photos)) return photos;
  if (typeof photos === 'string') {
    try {
      const parsed = JSON.parse(photos);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const parseHoroscope = (horoscope) => {
  if (horoscope && typeof horoscope === 'object') return horoscope;
  if (typeof horoscope === 'string') {
    try {
      return JSON.parse(horoscope) || {};
    } catch {
      return {};
    }
  }
  return {};
};

const MainMenu = ({ onNavigate, onDataChanged }) => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    let active = true;
    const fetchProfiles = async () => {
      setLoading(true);
      try {
        const result = await window.electronAPI.getProfiles();
        if (active && result && result.success && Array.isArray(result.data)) {
          setProfiles(result.data);
          if (onDataChanged) onDataChanged();
        }
      } catch (err) {
        console.error('Error loading dashboard profiles:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProfiles();
    return () => {
      active = false;
    };
  }, [onDataChanged]);

  const totalCount = profiles.length;
  const activeCount = profiles.filter((p) => p.IsActive === 1 || p.IsActive === true).length;
  const maleCount = profiles.filter(
    (p) => p.Gender === 'ஆண்' || p.Gender === 'Male' || p.Gender === 'male'
  ).length;
  const femaleCount = profiles.filter(
    (p) => p.Gender === 'பெண்' || p.Gender === 'Female' || p.Gender === 'female'
  ).length;
  const marriedCount = profiles.filter(
    (p) => p.MarriedThroughService === 1 || p.MarriedThroughService === true
  ).length;

  const recentProfiles = profiles.slice(0, 6);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    onNavigate('search', null, { searchQuery: quickQuery });
  };

  const kpis = [
    {
      label: 'மொத்த சுயவிவரங்கள்',
      value: totalCount,
      sub: 'பதிவு செய்யப்பட்ட மொத்தம்',
      icon: <PeopleOutline />,
      color: NAVY_TEAL.primary,
      bg: NAVY_TEAL.primarySoft,
    },
    {
      label: 'செயலில் உள்ளவை',
      value: activeCount,
      sub: 'தேடலில் காண்பிக்கப்படும்',
      icon: <CheckCircleOutline />,
      color: NAVY_TEAL.success,
      bg: NAVY_TEAL.successSoft,
    },
    {
      label: 'ஆண் / பெண்',
      value: `${maleCount} / ${femaleCount}`,
      sub: 'பாலின விகிதம்',
      icon: <Wc />,
      color: NAVY_TEAL.accent,
      bg: NAVY_TEAL.accentSoft,
    },
    {
      label: 'திருமணம் ஆனவை',
      value: marriedCount,
      sub: 'சங்கம் மூலம் இணைந்தவை',
      icon: <FavoriteBorder />,
      color: NAVY_TEAL.warning,
      bg: NAVY_TEAL.warningSoft,
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header + Quick Global Search */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', lg: 'center' },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" className="tamil-heading" sx={{ mb: 0.5 }}>
            தமிழ்நாடு சைவ வேளாளர் சங்கம், தஞ்சாவூர்
          </Typography>
          <Typography variant="body2" className="tamil-text">
            திருமண மேலாண்மை மென்பொருள் — சுயவிவரங்களின் சுருக்கம் மற்றும் விரைவு அணுகல்
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleGlobalSearch}
          sx={{ display: 'flex', gap: 1, width: { xs: '100%', lg: 420 } }}
        >
          <TranslatableTextField
            size="small"
            fullWidth
            defaultTamil={true}
            hideHelperText
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="பெயர், ID அல்லது நட்சத்திரம் தேடுக..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" sx={{ color: NAVY_TEAL.muted }} />
                </InputAdornment>
              ),
            }}
          />
          <Button type="submit" variant="contained" sx={{ px: 2.5, flexShrink: 0 }}>
            தேடு
          </Button>
        </Box>
      </Box>

      {/* 4 KPI Cards */}
      <Grid container spacing={2}>
        {kpis.map((kpi) => (
          <Grid item xs={12} sm={6} lg={3} key={kpi.label}>
            <Paper sx={{ p: 2.25, height: '100%', display: 'flex', justifyContent: 'space-between', gap: 1.5 }}>
              <Box>
                <Typography variant="caption" className="tamil-text" sx={{ color: NAVY_TEAL.muted, fontWeight: 600 }}>
                  {kpi.label}
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 800, color: NAVY_TEAL.ink, mt: 0.5, fontVariantNumeric: 'tabular-nums' }}
                >
                  {loading ? '—' : kpi.value}
                </Typography>
                <Typography variant="caption" className="tamil-text" sx={{ color: NAVY_TEAL.muted }}>
                  {kpi.sub}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: kpi.bg,
                  color: kpi.color,
                  flexShrink: 0,
                }}
              >
                {kpi.icon}
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Lower Split: Recent Profiles + Quick Actions */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ overflow: 'hidden', height: '100%' }}>
            <Box
              sx={{
                px: 2.5,
                py: 1.75,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: `1px solid ${NAVY_TEAL.border}`,
              }}
            >
              <Typography variant="h6" className="tamil-text">
                சமீபத்தில் சேர்க்கப்பட்டவை
              </Typography>
              <Button
                size="small"
                onClick={() => onNavigate('search')}
                sx={{ fontWeight: 700, color: NAVY_TEAL.primary }}
              >
                அனைத்தையும் பார்க்க →
              </Button>
            </Box>

            {loading ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2">ஏற்றுகிறது...</Typography>
              </Box>
            ) : recentProfiles.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  சுயவிவரங்கள் இன்னும் சேர்க்கப்படவில்லை
                </Typography>
                <Button variant="contained" startIcon={<Add />} onClick={() => onNavigate('new')}>
                  புதிய பதிவு
                </Button>
              </Box>
            ) : (
              <Box>
                {recentProfiles.map((profile, idx) => {
                  const photos = parsePhotos(profile.Photos);
                  const horoscope = parseHoroscope(profile.Horoscope);
                  const age = calculateAge(profile.DateOfBirth);
                  const isMale =
                    profile.Gender === 'ஆண்' || profile.Gender === 'Male' || profile.Gender === 'male';
                  const isActive = profile.IsActive === 1 || profile.IsActive === true;
                  const married =
                    profile.MarriedThroughService === 1 || profile.MarriedThroughService === true;

                  return (
                    <React.Fragment key={profile.ProfileID}>
                      {idx > 0 && <Divider />}
                      <Box
                        onClick={() => onNavigate('view', profile.ProfileID)}
                        sx={{
                          px: 2.5,
                          py: 1.6,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 2,
                          cursor: 'pointer',
                          transition: 'background-color 0.15s ease',
                          '&:hover': { backgroundColor: '#F8FAFC' },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, minWidth: 0 }}>
                          <Avatar
                            src={photos[0]?.data || undefined}
                            alt={profile.Name}
                            sx={{
                              width: 42,
                              height: 42,
                              fontWeight: 700,
                              fontSize: '0.9rem',
                              backgroundColor: isMale ? NAVY_TEAL.maleBg : NAVY_TEAL.femaleBg,
                              color: isMale ? NAVY_TEAL.maleFg : NAVY_TEAL.femaleFg,
                            }}
                          >
                            {(profile.Name || 'சு').slice(0, 2)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" className="tamil-text" sx={{ fontWeight: 700 }} noWrap>
                              {profile.Name}
                            </Typography>
                            <Typography variant="caption" className="tamil-text" sx={{ color: NAVY_TEAL.muted }} noWrap display="block">
                              {profile.ProfileID} • {age ? `${age} வயது` : '-'}
                              {horoscope.natchathiram ? ` • ${horoscope.natchathiram}` : ''}
                              {profile.Education ? ` • ${profile.Education}` : ''}
                            </Typography>
                          </Box>
                        </Box>

                        <Chip
                          size="small"
                          label={isActive ? 'செயலில்' : married ? 'திருமணம் ஆனது' : 'செயல்நீக்கம்'}
                          sx={{
                            flexShrink: 0,
                            backgroundColor: isActive ? NAVY_TEAL.successSoft : NAVY_TEAL.warningSoft,
                            color: isActive ? NAVY_TEAL.success : NAVY_TEAL.warning,
                            fontSize: '0.72rem',
                          }}
                        />
                      </Box>
                    </React.Fragment>
                  );
                })}
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
            <Typography variant="h6" className="tamil-text" sx={{ mb: 0.5 }}>
              விரைவு செயல்கள்
            </Typography>
            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<Add />}
              onClick={() => onNavigate('new')}
              sx={{
                py: 1.25,
                backgroundColor: NAVY_TEAL.accent,
                '&:hover': { backgroundColor: NAVY_TEAL.accentHover },
              }}
            >
              புதிய சுயவிவரம் சேர்க்க
            </Button>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Search />}
              onClick={() => onNavigate('search')}
              sx={{ py: 1.1, justifyContent: 'flex-start', px: 2 }}
            >
              சுயவிவரங்களை தேடுக
            </Button>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Assessment />}
              onClick={() => onNavigate('report')}
              sx={{ py: 1.1, justifyContent: 'flex-start', px: 2 }}
            >
              வருடாந்திர பட்டியல்
            </Button>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Print />}
              onClick={() => onNavigate('address')}
              sx={{ py: 1.1, justifyContent: 'flex-start', px: 2 }}
            >
              முகவரி அச்சிடு
            </Button>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<Backup />}
              onClick={() => onNavigate('backup')}
              sx={{ py: 1.1, justifyContent: 'flex-start', px: 2 }}
            >
              காப்புப்பிரதி / மீட்டமை
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MainMenu;
