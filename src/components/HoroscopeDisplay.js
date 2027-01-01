import React from 'react';
import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from '@mui/material';
import { NAVY_TEAL } from '../theme';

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

const HoroscopeDisplay = ({ horoscope = {}, compact = false }) => {
  const getGrahaAbbrev = (grahaName) => {
    const graha = GRAHAS.find((g) => g.name === grahaName);
    return graha ? graha.abbrev : grahaName;
  };

  if (!horoscope || Object.keys(horoscope).length === 0) {
    return (
      <Paper sx={{ p: 2.5, textAlign: 'center', backgroundColor: NAVY_TEAL.canvas }}>
        <Typography variant="body2" color="text.secondary">
          ஜாதகத் தகவல் இல்லை
        </Typography>
      </Paper>
    );
  }

  let grahas = [];
  if (Array.isArray(horoscope.grahas)) {
    grahas = horoscope.grahas;
  } else if (typeof horoscope.grahas === 'string') {
    try {
      grahas = JSON.parse(horoscope.grahas);
    } catch {
      grahas = [];
    }
  }

  const renderHouse = (houseIndex) => {
    const list = Array.isArray(grahas[houseIndex]) ? grahas[houseIndex] : [];
    return (
      <Box
        sx={{
          p: compact ? 0.5 : 1,
          minHeight: compact ? 52 : 96,
          borderRight: `1.5px solid ${NAVY_TEAL.chartLine}`,
          borderBottom: `1.5px solid ${NAVY_TEAL.chartLine}`,
          backgroundColor: NAVY_TEAL.surface,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontSize: '0.68rem',
            color: NAVY_TEAL.muted,
            lineHeight: 1,
            mb: 0.4,
            fontWeight: 600,
          }}
        >
          {houseIndex + 1}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 0.4,
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
          }}
        >
          {list.length > 0 ? (
            list.map((graha) => (
              <Chip
                key={graha}
                label={getGrahaAbbrev(graha)}
                size="small"
                sx={{
                  height: compact ? 20 : 24,
                  fontSize: compact ? '0.68rem' : '0.74rem',
                  fontWeight: 700,
                  borderRadius: 1,
                  backgroundColor: NAVY_TEAL.chartChipBg,
                  color: NAVY_TEAL.chartChipFg,
                  '& .MuiChip-label': { px: compact ? 0.6 : 0.9 },
                }}
              />
            ))
          ) : (
            <Typography variant="caption" sx={{ color: '#CBD5E1', fontSize: '0.7rem' }}>
              -
            </Typography>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box>
      {!compact && (
        <TableContainer component={Paper} sx={{ mb: 2.5, overflow: 'hidden' }}>
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, width: '20%', backgroundColor: NAVY_TEAL.surfaceAlt, color: NAVY_TEAL.muted }}>
                  ராசி
                </TableCell>
                <TableCell sx={{ width: '30%', fontWeight: 600 }}>{horoscope.rasi || '-'}</TableCell>
                <TableCell sx={{ fontWeight: 700, width: '20%', backgroundColor: NAVY_TEAL.surfaceAlt, color: NAVY_TEAL.muted }}>
                  நட்சத்திரம்
                </TableCell>
                <TableCell sx={{ width: '30%', fontWeight: 600 }}>{horoscope.natchathiram || '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, backgroundColor: NAVY_TEAL.surfaceAlt, color: NAVY_TEAL.muted }}>
                  பாதம்
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{horoscope.patham || '-'}</TableCell>
                <TableCell sx={{ fontWeight: 700, backgroundColor: NAVY_TEAL.surfaceAlt, color: NAVY_TEAL.muted }}>
                  பிறந்த நேரம்
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{horoscope.birthTime || '-'}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, backgroundColor: NAVY_TEAL.surfaceAlt, color: NAVY_TEAL.muted }}>
                  திசை
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{horoscope.disai || '-'}</TableCell>
                <TableCell sx={{ fontWeight: 700, backgroundColor: NAVY_TEAL.surfaceAlt, color: NAVY_TEAL.muted }}>
                  இருப்பு
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{horoscope.iruppu || '-'}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {!compact && (
        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, color: NAVY_TEAL.ink }}>
          ஜாதக வரைபடம் (ராசி கட்டம்)
        </Typography>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(4, auto)',
            width: '100%',
            maxWidth: compact ? '100%' : 560,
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
              p: compact ? 1 : 2,
              borderRight: `1.5px solid ${NAVY_TEAL.chartLine}`,
              borderBottom: `1.5px solid ${NAVY_TEAL.chartLine}`,
              backgroundColor: NAVY_TEAL.chartCenter,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: compact ? 0.35 : 0.75,
            }}
          >
            {compact ? (
              <>
                <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.primary, fontSize: '0.75rem' }}>
                  {horoscope.natchathiram || '-'}
                </Typography>
                <Typography variant="caption" sx={{ color: NAVY_TEAL.ink, fontSize: '0.72rem' }}>
                  {horoscope.rasi || '-'}
                </Typography>
                <Typography variant="caption" sx={{ color: NAVY_TEAL.muted, fontSize: '0.7rem' }}>
                  {horoscope.disai || '-'}
                </Typography>
              </>
            ) : (
              <>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.muted, display: 'block' }}>
                    பிறந்த தேதி
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                    {horoscope.birthDate || '-'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.muted, display: 'block' }}>
                    நட்சத்திரம்
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: NAVY_TEAL.primary }}>
                    {horoscope.natchathiram || '-'}
                    {horoscope.patham ? ` (${horoscope.patham})` : ''}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: NAVY_TEAL.muted, display: 'block' }}>
                    திசை / இருப்பு
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: NAVY_TEAL.ink }}>
                    {horoscope.disai || '-'} • {horoscope.iruppu || '-'}
                  </Typography>
                </Box>
              </>
            )}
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
      </Box>
    </Box>
  );
};

export default HoroscopeDisplay;
