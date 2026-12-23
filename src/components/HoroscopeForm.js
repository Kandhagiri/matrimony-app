import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { NAVY_TEAL } from '../theme';
import { disablePramukhIME } from '../utils/tamilTransliteration';
import { normalizeNatchathiram } from '../utils/dataSanitization';

const RASIS = [
  'மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி',
  'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்',
];

const NATCHATHIRAMS = [
  'அஸ்வினி', 'பரணி', 'கிருத்திகை', 'ரோகிணி', 'மிருகசீரிடம்', 'திருவாதிரை',
  'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்',
  'அஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை',
  'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்',
  'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி',
];

const DISAIS = [
  'சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது',
];

const GRAHAS = [
  { name: 'சூரியன்', abbrev: 'சூ' },
  { name: 'சந்திரன்', abbrev: 'ச' },
  { name: 'செவ்வாய்', abbrev: 'செ' },
  { name: 'புதன்', abbrev: 'பு' },
  { name: 'குரு', abbrev: 'கு' },
  { name: 'சுக்கிரன்', abbrev: 'சுக' },
  { name: 'சனி', abbrev: 'சனி' },
  { name: 'ராகு', abbrev: 'ரா' },
  { name: 'கேது', abbrev: 'கே' },
  { name: 'லக்னம்', abbrev: 'ல' },
];

const emptyGrahas = () => Array(12).fill(null).map(() => []);

const HoroscopeForm = ({ horoscope = {}, onChange, dateOfBirth }) => {
  const [localHoroscope, setLocalHoroscope] = useState({
    rasi: '',
    natchathiram: '',
    patham: '',
    birthDate: dateOfBirth || '',
    birthTime: '',
    disai: '',
    iruppu: '',
    grahas: emptyGrahas(),
    ...horoscope,
    natchathiram: normalizeNatchathiram(horoscope?.natchathiram),
    grahas:
      Array.isArray(horoscope?.grahas) && horoscope.grahas.length === 12
        ? horoscope.grahas
        : emptyGrahas(),
  });

  const [grahaDialog, setGrahaDialog] = useState({ open: false, houseIndex: null });
  const [selectedGrahas, setSelectedGrahas] = useState([]);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (dateOfBirth && dateOfBirth !== localHoroscope.birthDate) {
      const updated = { ...localHoroscope, birthDate: dateOfBirth };
      setLocalHoroscope(updated);
      if (onChangeRef.current) {
        setTimeout(() => {
          onChangeRef.current(updated);
        }, 0);
      }
    }
  }, [dateOfBirth]);

  const handleChange = (field, value) => {
    const updated = { ...localHoroscope, [field]: value };
    setLocalHoroscope(updated);
    if (onChange) {
      onChange(updated);
    }
  };

  const handleHouseClick = (houseIndex) => {
    if (houseIndex === -1) return;
    setSelectedGrahas([...(localHoroscope.grahas[houseIndex] || [])]);
    setGrahaDialog({ open: true, houseIndex });
  };

  const handleGrahaToggle = (grahaName) => {
    if (selectedGrahas.includes(grahaName)) {
      setSelectedGrahas(selectedGrahas.filter((g) => g !== grahaName));
    } else {
      setSelectedGrahas([...selectedGrahas, grahaName]);
    }
  };

  const handleGrahaSave = () => {
    const updatedGrahas = [...localHoroscope.grahas];
    updatedGrahas[grahaDialog.houseIndex] = selectedGrahas;
    handleChange('grahas', updatedGrahas);
    setGrahaDialog({ open: false, houseIndex: null });
  };

  const getGrahaAbbrev = (grahaName) => {
    const graha = GRAHAS.find((g) => g.name === grahaName);
    return graha ? graha.abbrev : grahaName;
  };

  const renderHouse = (houseIndex) => {
    const houseGrahas = localHoroscope.grahas[houseIndex] || [];
    return (
      <Box
        onClick={() => handleHouseClick(houseIndex)}
        sx={{
          p: 1,
          minHeight: 88,
          cursor: 'pointer',
          borderRight: `1.5px solid ${NAVY_TEAL.chartLine}`,
          borderBottom: `1.5px solid ${NAVY_TEAL.chartLine}`,
          backgroundColor: NAVY_TEAL.surface,
          display: 'flex',
          flexDirection: 'column',
          transition: 'background-color 0.12s ease',
          '&:hover': {
            backgroundColor: NAVY_TEAL.primarySoft,
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
          <Typography variant="caption" sx={{ color: NAVY_TEAL.muted, fontSize: '0.68rem', fontWeight: 600 }}>
            {houseIndex + 1}
          </Typography>
          <Typography variant="caption" sx={{ color: NAVY_TEAL.primary, fontSize: '0.75rem', fontWeight: 700, lineHeight: 1 }}>
            +
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4, justifyContent: 'center', alignItems: 'center', flex: 1 }}>
          {houseGrahas.length > 0 ? (
            houseGrahas.map((graha) => (
              <Chip
                key={graha}
                label={getGrahaAbbrev(graha)}
                size="small"
                sx={{
                  height: 23,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: 1,
                  backgroundColor: NAVY_TEAL.chartChipBg,
                  color: NAVY_TEAL.chartChipFg,
                  '& .MuiChip-label': { px: 0.8 },
                }}
              />
            ))
          ) : (
            <Typography variant="caption" sx={{ fontSize: '0.68rem', color: '#94A3B8' }}>
              சேர்க்க
            </Typography>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box>
      <Grid container spacing={3} alignItems="flex-start">
        {/* Left: Horoscope fields */}
        <Grid item xs={12} lg={5}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>ராசி</InputLabel>
                <Select
                  value={localHoroscope.rasi}
                  onChange={(e) => handleChange('rasi', e.target.value)}
                  label="ராசி"
                >
                  {RASIS.map((rasi) => (
                    <MenuItem key={rasi} value={rasi}>
                      {rasi}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>நட்சத்திரம்</InputLabel>
                <Select
                  value={localHoroscope.natchathiram}
                  onChange={(e) => handleChange('natchathiram', e.target.value)}
                  label="நட்சத்திரம்"
                >
                  {NATCHATHIRAMS.map((natch) => (
                    <MenuItem key={natch} value={natch}>
                      {natch}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>பாதம்</InputLabel>
                <Select
                  value={localHoroscope.patham}
                  onChange={(e) => handleChange('patham', e.target.value)}
                  label="பாதம்"
                >
                  <MenuItem value="">
                    <em>தேர்வு செய்யவும்</em>
                  </MenuItem>
                  {[1, 2, 3, 4].map((p) => (
                    <MenuItem key={p} value={p.toString()}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>திசை</InputLabel>
                <Select
                  value={localHoroscope.disai}
                  onChange={(e) => handleChange('disai', e.target.value)}
                  label="திசை"
                >
                  {DISAIS.map((disai) => (
                    <MenuItem key={disai} value={disai}>
                      {disai}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="இருப்பு"
                value={localHoroscope.iruppu}
                onChange={(e) => handleChange('iruppu', e.target.value)}
                fullWidth
                size="small"
                placeholder="1-10-25"
                onFocus={(e) => disablePramukhIME(e.target)}
                helperText="ஆங்கிலத்தில் மட்டும் உள்ளிடவும்"
              />
            </Grid>
          </Grid>
        </Grid>

        {/* Right: Interactive South Indian 4x4 Chart */}
        <Grid item xs={12} lg={7}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: NAVY_TEAL.ink }}>
              ராசி கட்டம் — கட்டத்தை கிளிக் செய்து கிரகங்களை சேர்க்கவும்
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gridTemplateRows: 'repeat(4, auto)',
              width: '100%',
              borderTop: `1.5px solid ${NAVY_TEAL.chartLine}`,
              borderLeft: `1.5px solid ${NAVY_TEAL.chartLine}`,
              borderRadius: 1.5,
              overflow: 'hidden',
            }}
          >
            {/* Row 1: 12, 1, 2, 3 */}
            {renderHouse(11)}
            {renderHouse(0)}
            {renderHouse(1)}
            {renderHouse(2)}

            {/* Row 2: 11, Center, 4 */}
            {renderHouse(10)}
            <Box
              sx={{
                gridColumn: '2 / 4',
                gridRow: '2 / 4',
                p: 2,
                borderRight: `1.5px solid ${NAVY_TEAL.chartLine}`,
                borderBottom: `1.5px solid ${NAVY_TEAL.chartLine}`,
                backgroundColor: NAVY_TEAL.chartCenter,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                gap: 0.75,
              }}
            >
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.muted, display: 'block' }}>
                  பிறந்த தேதி
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                  {localHoroscope.birthDate || '-'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.muted, display: 'block' }}>
                  நட்சத்திரம்
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: NAVY_TEAL.primary }}>
                  {localHoroscope.natchathiram || '-'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.muted, display: 'block' }}>
                  திசை / இருப்பு
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                  {localHoroscope.disai || '-'} • {localHoroscope.iruppu || '-'}
                </Typography>
              </Box>
            </Box>
            {renderHouse(3)}

            {/* Row 3: 10, (center), 5 */}
            {renderHouse(9)}
            {renderHouse(4)}

            {/* Row 4: 9, 8, 7, 6 */}
            {renderHouse(8)}
            {renderHouse(7)}
            {renderHouse(6)}
            {renderHouse(5)}
          </Box>
        </Grid>
      </Grid>

      <Dialog
        open={grahaDialog.open}
        onClose={() => setGrahaDialog({ open: false, houseIndex: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          கட்டம் {grahaDialog.houseIndex !== null ? grahaDialog.houseIndex + 1 : ''} — கிரகங்களைத் தேர்ந்தெடுக்கவும்
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={1} sx={{ mt: 0.5 }}>
            {GRAHAS.map((graha) => {
              const selected = selectedGrahas.includes(graha.name);
              return (
                <Grid item xs={6} sm={4} key={graha.name}>
                  <Chip
                    label={`${graha.name} (${graha.abbrev})`}
                    onClick={() => handleGrahaToggle(graha.name)}
                    sx={{
                      width: '100%',
                      cursor: 'pointer',
                      backgroundColor: selected ? NAVY_TEAL.primary : NAVY_TEAL.surfaceAlt,
                      color: selected ? '#FFFFFF' : NAVY_TEAL.ink,
                      '&:hover': {
                        backgroundColor: selected ? NAVY_TEAL.primaryHover : '#DCE3EC',
                      },
                    }}
                  />
                </Grid>
              );
            })}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={() => setGrahaDialog({ open: false, houseIndex: null })}>
            ரத்துசெய்
          </Button>
          <Button onClick={handleGrahaSave} variant="contained">
            சேமி
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HoroscopeForm;
