import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Paper,
  Button,
  Chip,
  Divider,
  Typography,
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Print } from '@mui/icons-material';
import { NAVY_TEAL } from '../theme';
import { formatDateForDisplay, calculateAge } from '../utils/dateUtils';

const YearlyReport = ({ onNavigate }) => {
  const [profiles, setProfiles] = useState([]);
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [genderFilter, setGenderFilter] = useState('all');
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const result = await window.electronAPI.getProfiles();

      if (result.success && result.data) {
        // Ensure Photos is parsed as array for each profile
        const profilesWithParsedPhotos = result.data.map(profile => {
          const parsedProfile = { ...profile };
          // Parse Photos if it's a string
          if (parsedProfile.Photos) {
            if (typeof parsedProfile.Photos === 'string') {
              try {
                parsedProfile.Photos = JSON.parse(parsedProfile.Photos);
              } catch (e) {
                parsedProfile.Photos = [];
              }
            } else if (!Array.isArray(parsedProfile.Photos)) {
              parsedProfile.Photos = [];
            }
          } else {
            parsedProfile.Photos = [];
          }
          return parsedProfile;
        });

        // Sort alphabetically by name
        const sorted = profilesWithParsedPhotos.sort((a, b) => {
          const an = parseInt(String(a.ProfileID || '').replace(/^SV/i, ''), 10) || 0;
          const bn = parseInt(String(b.ProfileID || '').replace(/^SV/i, ''), 10) || 0;
          return an - bn;
        });
        setProfiles(sorted);
        applyGenderFilter(sorted, genderFilter);
      }
    } catch (error) {
      console.error('Error loading profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyGenderFilter = (profilesToFilter, filter) => {
    if (filter === 'all') {
      setFilteredProfiles(profilesToFilter);
    } else {
      const filtered = profilesToFilter.filter(profile => {
        const isMale = profile.Gender === 'ஆண்' || profile.Gender === 'Male' || profile.Gender === 'male';
        return filter === 'male' ? isMale : !isMale;
      });
      setFilteredProfiles(filtered);
    }
  };

  const handleGenderFilterChange = (event) => {
    const newFilter = event.target.value;
    setGenderFilter(newFilter);
    applyGenderFilter(profiles, newFilter);
  };

  useEffect(() => {
    if (profiles.length > 0) {
      applyGenderFilter(profiles, genderFilter);
    }
  }, [genderFilter, profiles]);

  const renderHoroscopeChart = (horoscope) => {
    if (!horoscope || Object.keys(horoscope).length === 0) {
      return '<div style="text-align: center; color: #999; font-size: 10px;">ஜாதகம் இல்லை</div>';
    }

    const GRAHAS = {
      'சூரியன்': 'சூ',
      'சந்திரன்': 'ச',
      'செவ்வாய்': 'செ',
      'புதன்': 'பு',
      'குரு': 'கு',
      'சுக்கிரன்': 'சுக',
      'சனி': 'சனி',
      'ராகு': 'ரா',
      'கேது': 'கே',
      'லக்னம்': 'ல'
    };

    const getGrahaAbbrev = (grahaName) => GRAHAS[grahaName] || grahaName;

    // Parse grahas if needed
    let grahas = [];
    if (horoscope.grahas) {
      if (Array.isArray(horoscope.grahas)) {
        grahas = horoscope.grahas;
      } else if (typeof horoscope.grahas === 'string') {
        try {
          grahas = JSON.parse(horoscope.grahas);
        } catch (e) {
          grahas = [];
        }
      }
    }

    let html = '<div style="display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 0; width: 100%; margin: 4px auto 0;">';

    // Helper function to render a house
    const renderHouse = (houseIndex) => {
      const houseGrahas = Array.isArray(grahas[houseIndex]) ? grahas[houseIndex] : [];
      return `
        <div style="padding: 2px; min-height: 25px; border: 1px solid #778089; display: flex; flex-direction: column; font-size: 7px;">
          <div style="color: #778089; margin-bottom: 2px;display:none">${houseIndex + 1}</div>
          <div style="display: flex; flex-wrap: wrap; gap: 2px; justify-content: center; flex: 1; align-items: center;">
            ${houseGrahas.length > 0 ? houseGrahas.map(graha =>
        `<b>${getGrahaAbbrev(graha)}</b>`
      ).join('') : '<span style="color: #999; font-size: 7px;">-</span>'}
          </div>
        </div>
      `;
    };

    // Render in visual order: Row 1
    html += renderHouse(11); // House 12
    html += renderHouse(0);  // House 1
    html += renderHouse(1);  // House 2
    html += renderHouse(2);  // House 3

    // Row 2
    html += renderHouse(10); // House 11
    // Center cell (merged, spans 2x2)
    html += `
      <div style="grid-column: 2 / 4; grid-row: 2 / 4; padding: 4px; min-height: 50px; display: flex; flex-direction: column; align-items: center; justify-content: center; background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 2px; text-align: center; font-size: 7px;">
        <div style="font-weight: bold; margin-bottom: 2px;">பிறந்த தேதி</div>
        <div>${horoscope.birthDate || '-'}</div>
        <div style="font-weight: bold; margin-top: 4px; margin-bottom: 2px;">நட்சத்திரம்</div>
        <div>${horoscope.natchathiram || '-'}   ${horoscope.patham ? ` | பாதம்: ${horoscope.patham}` : ''}
</div>
        <div style="font-weight: bold; margin-top: 4px; margin-bottom: 2px;">திசை</div>
        <div>${horoscope.disai || '-'}</div>
        <div style="font-weight: bold; margin-top: 4px; margin-bottom: 2px;">இருப்பு</div>
        <div>${horoscope.iruppu || '-'}</div>
      </div>
    `;
    html += renderHouse(3);  // House 4

    // Row 3 (center already rendered)
    html += renderHouse(9);  // House 10
    // (center cell already rendered)
    html += renderHouse(4);  // House 5

    // Row 4
    html += renderHouse(8);  // House 9
    html += renderHouse(7);  // House 8
    html += renderHouse(6);  // House 7
    html += renderHouse(5);  // House 6

    html += '</div>';
    return html;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');

    const chunkArray = (array, size) => {
      const chunked = [];
      for (let i = 0; i < array.length; i += size) {
        chunked.push(array.slice(i, i + size));
      }
      return chunked;
    };

    const profileChunks = chunkArray(filteredProfiles, 6);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Yearly Report - ${currentYear}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;700&display=swap');
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Noto Sans Tamil', sans-serif;
              padding: 0;
              margin: 0;
              background: #f5f5f5;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            @media print {
              @page {
                size: A4;
                margin: 0 !important;
              }
              body {
                padding: 0;
                margin: 0;
                background: white;
              }
              .page-break {
                page-break-after: always;
              }
              .title-page {
                page-break-after: always;
              }
            }
            .title-page {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              width: 210mm;
              height: 296mm;
              padding: 0.5in;
              box-sizing: border-box;
              text-align: center;
              background: linear-gradient(to bottom, #f5f5f5, #ffffff);
              margin: 0 auto;
              overflow: hidden;
            }
            .title-page h1 {
              font-size: 48px;
              margin-bottom: 30px;
              color: #1976d2;
              font-weight: bold;
            }
            .title-page h2 {
              font-size: 36px;
              margin-bottom: 50px;
              color: #333;
              font-weight: normal;
            }
            .title-page .subtitle {
              font-size: 24px;
              margin-bottom: 100px;
              color: #666;
            }
            .title-page .year {
              font-size: 32px;
              color: #1976d2;
              font-weight: bold;
              margin-top: 50px;
            }
            .title-page .stats {
              font-size: 18px;
              color: #666;
              margin-top: 80px;
            }
            .header {
              text-align: center;
              margin-bottom: 10px;
              padding-bottom: 8px;
              border-bottom: 1px solid #000;
              font-size: 10px;
            }
            .header h1 {
              font-size: 10px;
              margin-bottom: 2px;
            }
            .header h2 {
              font-size: 10px;
              font-weight: normal;
            }
            .page-container {
              display: flex;
              flex-direction: column;
              width: 210mm;
              height: 296mm;
              padding: 0.5in;
              box-sizing: border-box;
              margin: 0 auto;
              background: white;
              overflow: hidden;
            }
            .page-container.page-break {
              page-break-after: always;
            }
            .profile-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              grid-template-rows: repeat(2, 1fr);
              gap: 4px;
              flex: 1;
              min-height: 0;
            }
            .profile-card {
              border: 1px solid #ccc;
              padding: 6px;
              page-break-inside: avoid;
              display: flex;
              flex-direction: column;
              min-height: 0;
              overflow: hidden;
            }
            .profile-header {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 6px;
            }
            .profile-photo {
              width: 50px;
              height: 50px;
              object-fit: cover;
              border-radius: 4px;
              flex-shrink: 0;
            }
            .profile-name {
              font-weight: bold;
              font-size: 11px;
              line-height: 1.2;
            }
            .profile-details {
              font-size: 9px;
              margin-bottom: 4px;
              flex: 0 0 auto;
              line-height: 1.2;
            }
            .profile-details div {
              margin-bottom: 2px;
            }
            .horoscope-mini {
              margin-top: auto;
              font-size: 8px;
              padding-top: 6px;
            }
            .no-photo {
              width: 50px;
              height: 50px;
              background: #f0f0f0;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 4px;
              font-size: 30px;
              color: #999;
              flex-shrink: 0;
            }
          </style>
        </head>
        <body>
          <!-- Title Page -->
          <div class="title-page">
            <h1>தமிழ்நாடு சைவ வேளாளர் சங்கம்</h1>
            <h2>தஞ்சாவூர்</h2>
            <div class="subtitle">வருடாந்திர பட்டியல்</div>
            <div class="year">${currentYear}</div>
            <div class="stats">
              ${genderFilter === 'all'
        ? `மொத்த சுயவிவரங்கள்: ${filteredProfiles.length}`
        : genderFilter === 'male'
          ? `ஆண் சுயவிவரங்கள்: ${filteredProfiles.length}`
          : `பெண் சுயவிவரங்கள்: ${filteredProfiles.length}`}
            </div>
          </div>
          
          <!-- Content Pages -->
          ${profileChunks.map((chunk, chunkIndex) => `
            <div class="page-container ${chunkIndex < profileChunks.length - 1 ? 'page-break' : ''}">
              <div class="header">
                <b>தமிழ்நாடு சைவ வேளாளர் சங்கம், தஞ்சாவூர்</b>
                <b> | வருடாந்திர பட்டியல் - ${currentYear}</b>
              </div>
              <div class="profile-grid">
                ${chunk.map((profile, index) => {
            const age = calculateAge(profile.DateOfBirth);
            const hasPhoto = profile.Photos && Array.isArray(profile.Photos) && profile.Photos.length > 0;
            const isMale = profile.Gender === 'ஆண்' || profile.Gender === 'Male' || profile.Gender === 'male';
            const photoHtml = hasPhoto
              ? `<img src="${profile.Photos[0].data}" alt="${profile.Name}" class="profile-photo" />`
              : `<div class="no-photo">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="${isMale ? '#2196f3' : '#e91e63'}" style="width: 40px; height: 40px;">
                      ${isMale
                ? '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>'
                : '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>'}
                    </svg>
                  </div>`;

            // Parse horoscope if it's a string
            let horoscope = profile.Horoscope;
            if (horoscope && typeof horoscope === 'string') {
              try {
                horoscope = JSON.parse(horoscope);
              } catch (e) {
                horoscope = {};
              }
            }

            return `
                <div class="profile-card">
                  <div class="profile-header">
                    <div>
                      <div class="profile-name">${profile.Name}</div>
                      <div style="font-size: 9px;">ID: ${profile.ProfileID}</div>
                    </div>
                  </div>
                  <div class="profile-details">
                    <div><span style="color: #666;">பாலினம்:</span> <strong>${profile.Gender}</strong></div>
                    <div><span style="color: #666;">பிறந்த தேதி:</span> <strong>${formatDateForDisplay(profile.DateOfBirth)}</strong></div>
                    ${profile.FatherName ? `<div><span style="color: #666;">தந்தை:</span> <strong>${profile.FatherName}</strong></div>` : ''}
                    ${profile.MotherName ? `<div><span style="color: #666;">தாய்:</span> <strong>${profile.MotherName}</strong></div>` : ''}
                    ${profile.Height && profile.Height !== '0' && Number(profile.Height) !== 0 ? `<div><span style="color: #666;">உயரம்:</span> <strong>${profile.Height} செ.மீ</strong></div>` : ''}
                    ${profile.SkinComplexion ? `<div><span style="color: #666;">தோல் நிறம்:</span> <strong>${profile.SkinComplexion}</strong></div>` : ''}
                    ${((profile.Widower === true || profile.Widower === 1) || (profile.Divorcee === true || profile.Divorcee === 1)) ? `
                      <div><span style="color: #666;">நிலை:</span> <strong>
                        ${profile.Widower === true || profile.Widower === 1 ? 'விதவை/விதவர்' : ''}
                        ${(profile.Widower === true || profile.Widower === 1) && (profile.Divorcee === true || profile.Divorcee === 1) ? ' | ' : ''}
                        ${profile.Divorcee === true || profile.Divorcee === 1 ? 'விவாகரத்து பெற்றவர்' : ''}
                      </strong></div>
                    ` : ''}
                    ${profile.ContactNumber ? `<div><span style="color: #666;">தொடர்பு எண்:</span> <strong>${profile.ContactNumber}</strong></div>` : ''}

                    ${profile.EducationDetails ? `<div><span style="color: #666;">கல்வி:</span> <strong>${profile.EducationDetails}</strong></div>` : ''}
                    ${profile.OccupationDetails ? `<div><span style="color: #666;">தொழில்:</span> <strong>${profile.OccupationDetails}</strong></div>` : ''}
                    ${profile.Salary
                ? `<div>
       <span style="color: #666;">சம்பளம்:</span> 
       <strong>₹${Number(profile.Salary).toLocaleString('en-IN')}</strong>
     </div>`
                : ''
              }
                    ${profile.Address ? `<div><span style="color: #666;">முகவரி:</span> <strong>${profile.Address}</strong></div>` : ''}
                  </div>
                  <div class="horoscope-mini">
                    ${renderHoroscopeChart(horoscope)}
                  </div>
                </div>
              `;
          }).join('')}
              </div>
            </div>
          `).join('')}
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Header Bar */}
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
            வருடாந்திர பட்டியல் — {currentYear}
          </Typography>
          <Typography variant="body2" className="tamil-text">
            A4 அச்சு முன்னோட்டம் (பக்கத்திற்கு 6 சுயவிவர அட்டைகள்)
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>பாலினம்</InputLabel>
            <Select
              value={genderFilter}
              onChange={handleGenderFilterChange}
              label="பாலினம்"
            >
              <MenuItem value="all">அனைத்தும்</MenuItem>
              <MenuItem value="male">ஆண்</MenuItem>
              <MenuItem value="female">பெண்</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<Print />}
            onClick={handlePrint}
            disabled={loading || filteredProfiles.length === 0}
          >
            அச்சிடு ({filteredProfiles.length})
          </Button>
        </Box>
      </Box>

      {/* Summary Chips */}
      <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
        <Chip
          label={`காண்பிக்கப்படுபவை: ${filteredProfiles.length}`}
          sx={{ backgroundColor: NAVY_TEAL.primarySoft, color: NAVY_TEAL.primary, fontWeight: 700 }}
        />
        <Chip
          label={`மொத்த சுயவிவரங்கள்: ${profiles.length}`}
          sx={{ backgroundColor: NAVY_TEAL.accentSoft, color: NAVY_TEAL.success, fontWeight: 700 }}
        />
      </Box>

      {loading ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography>ஏற்றுகிறது...</Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {filteredProfiles.map((profile) => {
            const age = calculateAge(profile.DateOfBirth);
            const isMale =
              profile.Gender === 'ஆண்' || profile.Gender === 'Male' || profile.Gender === 'male';
            const hasPhoto =
              profile.Photos && Array.isArray(profile.Photos) && profile.Photos.length > 0;

            return (
              <Grid item xs={12} sm={6} lg={4} key={profile.ProfileID}>
                <Paper sx={{ p: 2.25, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1.5 }}>
                    <Avatar
                      src={hasPhoto ? profile.Photos[0].data : undefined}
                      alt={profile.Name}
                      sx={{
                        width: 52,
                        height: 52,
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
                        {profile.ProfileID} • {profile.Gender}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 1.25 }} />

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
                    <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                      <Box component="span" sx={{ color: NAVY_TEAL.muted }}>வயது:</Box> <strong>{age} ஆண்டுகள்</strong>
                    </Typography>
                    {profile.FatherName && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>தந்தை:</Box> <strong>{profile.FatherName}</strong>
                      </Typography>
                    )}
                    {profile.MotherName && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>தாய்:</Box> <strong>{profile.MotherName}</strong>
                      </Typography>
                    )}
                    {profile.Height && profile.Height !== '0' && Number(profile.Height) !== 0 && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>உயரம்:</Box> <strong>{profile.Height} செ.மீ</strong>
                      </Typography>
                    )}
                    {profile.SkinComplexion && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>தோல் நிறம்:</Box> <strong>{profile.SkinComplexion}</strong>
                      </Typography>
                    )}
                    {((profile.Widower === true || profile.Widower === 1) || (profile.Divorcee === true || profile.Divorcee === 1)) && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>நிலை:</Box>{' '}
                        <strong>
                          {[
                            (profile.Widower === true || profile.Widower === 1) ? 'விதவை/விதவர்' : '',
                            (profile.Divorcee === true || profile.Divorcee === 1) ? 'விவாகரத்து பெற்றவர்' : '',
                          ]
                            .filter(Boolean)
                            .join(' | ')}
                        </strong>
                      </Typography>
                    )}
                    {profile.EducationDetails && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>கல்வி:</Box> <strong>{profile.EducationDetails}</strong>
                      </Typography>
                    )}
                    {profile.OccupationDetails && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>தொழில்:</Box> <strong>{profile.OccupationDetails}</strong>
                      </Typography>
                    )}
                    {profile.Salary && (
                      <Typography variant="body2" sx={{ color: NAVY_TEAL.ink }}>
                        <Box component="span" sx={{ color: NAVY_TEAL.muted }}>சம்பளம்:</Box>{' '}
                        <strong style={{ color: NAVY_TEAL.primary }}>₹{Number(profile.Salary).toLocaleString('en-IN')}</strong>
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default YearlyReport;

