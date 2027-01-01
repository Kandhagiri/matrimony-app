import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Collapse,
  Divider,
  Drawer,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  Close,
  Edit,
  ExpandLess,
  ExpandMore,
  GridView,
  Search,
  TableRows,
  Visibility,
} from '@mui/icons-material';
import HoroscopeDisplay from './HoroscopeDisplay';
import TranslatableTextField from './TranslatableTextField';
import { NAVY_TEAL } from '../theme';
import { calculateAge, formatDateForDisplay } from '../utils/dateUtils';
import { disablePramukhIME } from '../utils/tamilTransliteration';

const NATCHATHIRAMS = [
  'அஸ்வினி', 'பரணி', 'கிருத்திகை', 'ரோகிணி', 'மிருகசீரிடம்', 'திருவாதிரை',
  'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்',
  'அஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை',
  'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்',
  'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி',
];

const EDUCATION_OPTIONS = [
  '10th Pass',
  '12th Pass',
  'Diploma',
  'Graduate',
  'Post Graduate',
  'Doctorate',
  'Other',
];

const DEFAULT_CRITERIA = {
  query: '',
  profileId: '',
  name: '',
  gender: '',
  minAge: '',
  maxAge: '',
  minSalary: '',
  maxSalary: '',
  natchathiram: '',
  education: '',
  isActive: undefined,
};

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

const SegmentedGroup = ({ options, value, onChange }) => (
  <Box
    sx={{
      display: 'inline-flex',
      borderRadius: 2,
      border: `1px solid ${NAVY_TEAL.border}`,
      overflow: 'hidden',
      backgroundColor: NAVY_TEAL.surface,
      flexShrink: 0,
    }}
  >
    {options.map((opt, idx) => {
      const selected = value === opt.value;
      return (
        <Box
          key={String(opt.value)}
          component="button"
          type="button"
          onClick={() => onChange(opt.value)}
          sx={{
            px: 1.5,
            py: 0.9,
            border: 'none',
            borderLeft: idx > 0 ? `1px solid ${NAVY_TEAL.border}` : 'none',
            backgroundColor: selected ? NAVY_TEAL.primary : 'transparent',
            color: selected ? '#FFFFFF' : NAVY_TEAL.ink,
            fontFamily: 'inherit',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'background-color 0.15s ease',
            '&:hover': {
              backgroundColor: selected ? NAVY_TEAL.primaryHover : NAVY_TEAL.surfaceAlt,
            },
          }}
        >
          {opt.label}
        </Box>
      );
    })}
  </Box>
);

const SearchPage = ({ onNavigate, criteria: controlledCriteria, onCriteriaChange }) => {
  const [localCriteria, setLocalCriteria] = useState(DEFAULT_CRITERIA);
  const criteria = controlledCriteria || localCriteria;
  const setCriteria = onCriteriaChange || setLocalCriteria;

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const [showMore, setShowMore] = useState(
    Boolean(
      criteria.minAge ||
        criteria.maxAge ||
        criteria.minSalary ||
        criteria.maxSalary ||
        criteria.natchathiram ||
        criteria.education
    )
  );
  const [previewProfile, setPreviewProfile] = useState(null);

  useEffect(() => {
    let active = true;
    const performSearch = async () => {
      setLoading(true);
      try {
        const searchCriteria = {
          ...criteria,
          minAge: criteria.minAge ? parseInt(criteria.minAge, 10) : undefined,
          maxAge: criteria.maxAge ? parseInt(criteria.maxAge, 10) : undefined,
          minSalary: criteria.minSalary ? parseFloat(criteria.minSalary) : undefined,
          maxSalary: criteria.maxSalary ? parseFloat(criteria.maxSalary) : undefined,
        };

        const result = await window.electronAPI.searchProfiles(searchCriteria);
        if (active) {
          if (result && result.success) {
            setResults(result.profiles || result.data || []);
          } else {
            setResults([]);
          }
        }
      } catch (error) {
        console.error('Search error:', error);
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    performSearch();
    return () => {
      active = false;
    };
  }, [criteria]);

  const handleInputChange = (field, value) => {
    setCriteria({ ...criteria, [field]: value });
  };

  const handleClear = () => {
    setCriteria({ ...DEFAULT_CRITERIA });
  };

  const handleEditProfile = (profile) => {
    const parsed = {
      ...profile,
      Photos: parsePhotos(profile.Photos),
      Horoscope: parseHoroscope(profile.Horoscope),
    };
    setPreviewProfile(null);
    onNavigate('edit', parsed);
  };

  const renderStatusChip = (profile) => {
    const isActive = profile.IsActive === 1 || profile.IsActive === true;
    const married = profile.MarriedThroughService === 1 || profile.MarriedThroughService === true;
    return (
      <Chip
        size="small"
        label={isActive ? 'செயலில்' : married ? 'திருமணம் ஆனது' : 'செயல்நீக்கம்'}
        sx={{
          fontSize: '0.72rem',
          backgroundColor: isActive ? NAVY_TEAL.successSoft : NAVY_TEAL.warningSoft,
          color: isActive ? NAVY_TEAL.success : NAVY_TEAL.warning,
        }}
      />
    );
  };

  const statusValue =
    criteria.isActive === undefined ? '' : criteria.isActive ? 'active' : 'inactive';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="h4" className="tamil-heading">
            தேடல் &amp; உலாவல்
          </Typography>
          <Typography variant="body2" className="tamil-text">
            வடிகட்டிகள் மாற்றமின்றி காக்கப்படும் — திருத்தி முடித்த பின் மீண்டும் இங்கே திரும்பலாம்
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            label={`முடிவுகள்: ${results.length}`}
            sx={{
              backgroundColor: NAVY_TEAL.primarySoft,
              color: NAVY_TEAL.primary,
              fontWeight: 700,
            }}
          />
          <Box
            sx={{
              display: 'inline-flex',
              borderRadius: 2,
              border: `1px solid ${NAVY_TEAL.border}`,
              overflow: 'hidden',
              backgroundColor: NAVY_TEAL.surface,
            }}
          >
            <Button
              size="small"
              startIcon={<TableRows fontSize="small" />}
              onClick={() => setViewMode('table')}
              data-testid="view-toggle-table"
              sx={{
                borderRadius: 0,
                px: 1.5,
                backgroundColor: viewMode === 'table' ? NAVY_TEAL.primary : 'transparent',
                color: viewMode === 'table' ? '#FFFFFF' : NAVY_TEAL.muted,
                '&:hover': {
                  backgroundColor: viewMode === 'table' ? NAVY_TEAL.primaryHover : NAVY_TEAL.surfaceAlt,
                },
              }}
            >
              அட்டவணை
            </Button>
            <Button
              size="small"
              startIcon={<GridView fontSize="small" />}
              onClick={() => setViewMode('cards')}
              data-testid="view-toggle-cards"
              sx={{
                borderRadius: 0,
                px: 1.5,
                backgroundColor: viewMode === 'cards' ? NAVY_TEAL.primary : 'transparent',
                color: viewMode === 'cards' ? '#FFFFFF' : NAVY_TEAL.muted,
                '&:hover': {
                  backgroundColor: viewMode === 'cards' ? NAVY_TEAL.primaryHover : NAVY_TEAL.surfaceAlt,
                },
              }}
            >
              அட்டைகள்
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Filter Bar */}
      <Paper sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <TranslatableTextField
            size="small"
            defaultTamil={true}
            hideHelperText
            value={criteria.query || ''}
            onChange={(e) =>
              setCriteria({ ...criteria, query: e.target.value, profileId: '', name: '' })
            }
            placeholder="பெயர், ID, தந்தை பெயர் அல்லது நட்சத்திரம்..."
            sx={{ flex: '1 1 260px', minWidth: 220 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" sx={{ color: NAVY_TEAL.muted }} />
                </InputAdornment>
              ),
            }}
          />

          <SegmentedGroup
            value={criteria.gender || ''}
            onChange={(val) => handleInputChange('gender', val)}
            options={[
              { value: '', label: 'அனைத்தும்' },
              { value: 'ஆண்', label: 'ஆண்' },
              { value: 'பெண்', label: 'பெண்' },
            ]}
          />

          <SegmentedGroup
            value={statusValue}
            onChange={(val) =>
              handleInputChange('isActive', val === '' ? undefined : val === 'active')
            }
            options={[
              { value: '', label: 'அனைத்தும்' },
              { value: 'active', label: 'செயலில்' },
              { value: 'inactive', label: 'செயல்நீக்கம்' },
            ]}
          />

          <Button
            variant="outlined"
            size="small"
            endIcon={showMore ? <ExpandLess /> : <ExpandMore />}
            onClick={() => setShowMore((prev) => !prev)}
            data-testid="toggle-more-filters"
            sx={{ py: 0.9 }}
          >
            மேலும்
          </Button>

          <Button variant="outlined" size="small" onClick={handleClear} sx={{ py: 0.9 }}>
            அழி
          </Button>
        </Box>

        <Collapse in={showMore}>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                size="small"
                label="குறைந்தபட்ச வயது"
                type="number"
                value={criteria.minAge}
                onChange={(e) => handleInputChange('minAge', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                size="small"
                label="அதிகபட்ச வயது"
                type="number"
                value={criteria.maxAge}
                onChange={(e) => handleInputChange('maxAge', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                size="small"
                label="குறைந்த சம்பளம்"
                type="number"
                value={criteria.minSalary}
                onChange={(e) => handleInputChange('minSalary', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                size="small"
                label="அதிக சம்பளம்"
                type="number"
                value={criteria.maxSalary}
                onChange={(e) => handleInputChange('maxSalary', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl size="small" fullWidth>
                <InputLabel>நட்சத்திரம்</InputLabel>
                <Select
                  value={criteria.natchathiram || ''}
                  onChange={(e) => handleInputChange('natchathiram', e.target.value)}
                  label="நட்சத்திரம்"
                  inputProps={{ 'data-testid': 'filter-natchathiram' }}
                >
                  <MenuItem value="">அனைத்தும்</MenuItem>
                  {NATCHATHIRAMS.map((n) => (
                    <MenuItem key={n} value={n}>
                      {n}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl size="small" fullWidth>
                <InputLabel>கல்வி</InputLabel>
                <Select
                  value={criteria.education || ''}
                  onChange={(e) => handleInputChange('education', e.target.value)}
                  label="கல்வி"
                >
                  <MenuItem value="">அனைத்தும்</MenuItem>
                  {EDUCATION_OPTIONS.map((edu) => (
                    <MenuItem key={edu} value={edu}>
                      {edu}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Collapse>
      </Paper>

      {/* Results */}
      {loading ? (
        <Paper sx={{ p: 5, textAlign: 'center' }}>
          <Typography className="tamil-text">தேடுகிறது...</Typography>
        </Paper>
      ) : results.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h6" className="tamil-text" sx={{ mb: 1 }}>
            பொருத்தமான சுயவிவரங்கள் இல்லை
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            வடிகட்டிகளை மாற்றி மீண்டும் முயற்சிக்கவும்
          </Typography>
          <Button variant="outlined" onClick={handleClear}>
            வடிகட்டிகளை அழி
          </Button>
        </Paper>
      ) : viewMode === 'table' ? (
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ '& .MuiTableCell-root': { px: 1.5, py: 1.1 } }}>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>பெயர் &amp; தந்தை</TableCell>
                <TableCell>வயது</TableCell>
                <TableCell>நட்சத்திரம்</TableCell>
                <TableCell>கல்வி / தொழில்</TableCell>
                <TableCell>நிலை</TableCell>
                <TableCell align="right">செயல்</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {results.map((profile) => {
                const age = calculateAge(profile.DateOfBirth);
                const photos = parsePhotos(profile.Photos);
                const horoscope = parseHoroscope(profile.Horoscope);
                const isMale =
                  profile.Gender === 'ஆண்' || profile.Gender === 'Male' || profile.Gender === 'male';

                return (
                  <TableRow
                    key={profile.ProfileID}
                    hover
                    onClick={() => setPreviewProfile(profile)}
                    sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
                  >
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography
                        variant="caption"
                        sx={{ fontFamily: 'monospace', fontWeight: 700, color: NAVY_TEAL.primary }}
                      >
                        {profile.ProfileID}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.1 }}>
                        <Avatar
                          src={photos[0]?.data || undefined}
                          alt={profile.Name}
                          sx={{
                            width: 34,
                            height: 34,
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            flexShrink: 0,
                            backgroundColor: isMale ? NAVY_TEAL.maleBg : NAVY_TEAL.femaleBg,
                            color: isMale ? NAVY_TEAL.maleFg : NAVY_TEAL.femaleFg,
                          }}
                        >
                          {(profile.Name || 'சு').slice(0, 2)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: NAVY_TEAL.ink, maxWidth: 210 }} noWrap>
                            {profile.Name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: NAVY_TEAL.muted, display: 'block', maxWidth: 210 }} noWrap>
                            {profile.FatherName || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                        {age ? `${age} வயது` : '-'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>
                        {profile.Gender}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                        {horoscope.natchathiram || '-'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>
                        {horoscope.rasi || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink, maxWidth: 165 }} noWrap>
                        {profile.Education || profile.EducationDetails || '-'}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: NAVY_TEAL.muted, display: 'block', maxWidth: 165 }}
                        noWrap
                      >
                        {profile.OccupationDetails || profile.Occupation || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{renderStatusChip(profile)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{ whiteSpace: 'nowrap' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => onNavigate('view', profile.ProfileID)}
                        sx={{ mr: 0.75, py: 0.35, px: 1.1, minWidth: 'auto', fontSize: '0.78rem' }}
                      >
                        பார்க்க
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleEditProfile(profile)}
                        sx={{ py: 0.35, px: 1.1, minWidth: 'auto', fontSize: '0.78rem' }}
                      >
                        திருத்து
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Grid container spacing={2}>
          {results.map((profile) => {
            const age = calculateAge(profile.DateOfBirth);
            const photos = parsePhotos(profile.Photos);
            const horoscope = parseHoroscope(profile.Horoscope);
            const isMale =
              profile.Gender === 'ஆண்' || profile.Gender === 'Male' || profile.Gender === 'male';

            return (
              <Grid item xs={12} sm={6} lg={4} key={profile.ProfileID}>
                <Card
                  onClick={() => setPreviewProfile(profile)}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
                    '&:hover': {
                      borderColor: NAVY_TEAL.primary,
                      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                    },
                  }}
                >
                  <CardContent sx={{ pb: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                        <Avatar
                          src={photos[0]?.data || undefined}
                          alt={profile.Name}
                          sx={{
                            width: 48,
                            height: 48,
                            fontWeight: 700,
                            backgroundColor: isMale ? NAVY_TEAL.maleBg : NAVY_TEAL.femaleBg,
                            color: isMale ? NAVY_TEAL.maleFg : NAVY_TEAL.femaleFg,
                          }}
                        >
                          {(profile.Name || 'சு').slice(0, 2)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }} noWrap>
                            {profile.Name}
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: NAVY_TEAL.primary }}>
                            {profile.ProfileID}
                          </Typography>
                        </Box>
                      </Box>
                      {renderStatusChip(profile)}
                    </Box>

                    <Divider sx={{ my: 1.25 }} />
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>வயது</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>{age ? `${age} வயது` : '-'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>பாலினம்</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>{profile.Gender}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>ராசி</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>{horoscope.rasi || '-'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>நட்சத்திரம்</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>{horoscope.natchathiram || '-'}</Typography>
                      </Grid>
                      {(profile.Education || profile.EducationDetails) && (
                        <Grid item xs={12}>
                          <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>கல்வி</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }} noWrap>
                            {profile.EducationDetails || profile.Education}
                          </Typography>
                        </Grid>
                      )}
                    </Grid>
                  </CardContent>
                  <CardActions
                    sx={{ px: 2, py: 1.25, borderTop: `1px solid ${NAVY_TEAL.border}`, gap: 1 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      size="small"
                      variant="outlined"
                      fullWidth
                      onClick={() => onNavigate('view', profile.ProfileID)}
                    >
                      பார்க்க
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      fullWidth
                      onClick={() => handleEditProfile(profile)}
                    >
                      திருத்து
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Quick Preview Slide-Over Drawer */}
      <Drawer
        anchor="right"
        open={Boolean(previewProfile)}
        onClose={() => setPreviewProfile(null)}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 440 },
            borderRadius: 0,
            border: 'none',
            borderLeft: `1px solid ${NAVY_TEAL.border}`,
            p: 2.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          },
        }}
      >
        {previewProfile && (() => {
          const p = previewProfile;
          const photos = parsePhotos(p.Photos);
          const horoscope = parseHoroscope(p.Horoscope);
          const age = calculateAge(p.DateOfBirth);
          const isMale = p.Gender === 'ஆண்' || p.Gender === 'Male' || p.Gender === 'male';

          return (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                  <Avatar
                    src={photos[0]?.data || undefined}
                    alt={p.Name}
                    sx={{
                      width: 52,
                      height: 52,
                      fontWeight: 700,
                      backgroundColor: isMale ? NAVY_TEAL.maleBg : NAVY_TEAL.femaleBg,
                      color: isMale ? NAVY_TEAL.maleFg : NAVY_TEAL.femaleFg,
                    }}
                  >
                    {(p.Name || 'சு').slice(0, 2)}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: NAVY_TEAL.primary }}>
                      {p.ProfileID} • விரைவு முன்னோட்டம்
                    </Typography>
                    <Typography variant="h6" sx={{ lineHeight: 1.25 }} noWrap>
                      {p.Name}
                    </Typography>
                  </Box>
                </Box>
                <IconButton size="small" onClick={() => setPreviewProfile(null)}>
                  <Close />
                </IconButton>
              </Box>

              <Divider />

              <Box sx={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Paper sx={{ p: 2, backgroundColor: NAVY_TEAL.canvas }}>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>வயது / பிறந்த தேதி</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                        {age ? `${age} வயது` : '-'} • {formatDateForDisplay(p.DateOfBirth)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>நிலை</Typography>
                      <Box sx={{ mt: 0.25 }}>{renderStatusChip(p)}</Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>தந்தை பெயர்</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>{p.FatherName || '-'}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>தொடர்பு எண்</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>{p.ContactNumber || '-'}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="caption" sx={{ color: NAVY_TEAL.muted }}>கல்வி &amp; தொழில்</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                        {[p.EducationDetails || p.Education, p.OccupationDetails || p.Occupation].filter(Boolean).join(' • ') || '-'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: NAVY_TEAL.ink }}>
                    ஜாதக சுருக்கம்
                    {horoscope.rasi || horoscope.natchathiram
                      ? ` (${[horoscope.rasi, horoscope.natchathiram].filter(Boolean).join(' • ')})`
                      : ''}
                  </Typography>
                  <HoroscopeDisplay horoscope={horoscope} compact />
                </Box>
              </Box>

              <Divider />
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<Visibility />}
                  onClick={() => {
                    const id = p.ProfileID;
                    setPreviewProfile(null);
                    onNavigate('view', id);
                  }}
                >
                  முழு விவரம் பார்க்க
                </Button>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<Edit />}
                  onClick={() => handleEditProfile(p)}
                >
                  திருத்து
                </Button>
              </Box>
            </>
          );
        })()}
      </Drawer>
    </Box>
  );
};

export default SearchPage;
