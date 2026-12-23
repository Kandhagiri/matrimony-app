import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { ArrowBack, ArrowForward, Check, Save } from '@mui/icons-material';
import TamilTextField from './TamilTextField';
import TranslatableTextField from './TranslatableTextField';
import ImageUpload from './ImageUpload';
import HoroscopeForm from './HoroscopeForm';
import { NAVY_TEAL } from '../theme';
import {
  formatDateForDisplay,
  formatDateForStorage,
  formatDateInput,
  isValidDate,
} from '../utils/dateUtils';
import { sanitizeProfileData } from '../utils/dataSanitization';
import { disablePramukhIME } from '../utils/tamilTransliteration';

const GENDERS = ['ஆண்', 'பெண்', 'மற்றவை'];
const SKIN_COMPLEXIONS = [
  'வெளிறிய நிறம் (Fair)',
  'மாநிறம் (Wheatish)',
  'கருமையான நிறம் (Dark)',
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
const OCCUPATION_OPTIONS = [
  'Government Employee',
  'Private Employee',
  'Business',
  'Professional',
  'Student',
  'Homemaker',
  'Other',
];

const STEPS = [
  { id: 0, title: 'அடிப்படை & குடும்பம்' },
  { id: 1, title: 'கல்வி & தொழில்' },
  { id: 2, title: 'ஜாதகம்' },
  { id: 3, title: 'புகைப்படங்கள்' },
];

const EditProfile = ({ profile, onNavigate, onShowSnackbar, onDataChanged }) => {
  const [formData, setFormData] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [showHoroscope, setShowHoroscope] = useState(false);
  const [dateInputValue, setDateInputValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      const displayDate = formatDateForDisplay(profile.DateOfBirth);
      setDateInputValue(displayDate);
      setFormData({
        ...profile,
        DateOfBirth: displayDate,
        Widower: profile.Widower === true || profile.Widower === 1,
        Divorcee: profile.Divorcee === true || profile.Divorcee === 1,
        Photos: Array.isArray(profile.Photos) ? profile.Photos : [],
        Horoscope: profile.Horoscope && typeof profile.Horoscope === 'object' ? profile.Horoscope : {},
      });
      setShowHoroscope(Boolean(profile.Horoscope && Object.keys(profile.Horoscope).length > 0));
    }
  }, [profile]);

  if (!profile) {
    return (
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <Typography className="tamil-text">
            திருத்த சுயவிவரம் தேர்ந்தெடுக்கப்படவில்லை
          </Typography>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => onNavigate('main')}
            variant="outlined"
          >
            முதன்மை பட்டி
          </Button>
        </Box>
      </Paper>
    );
  }

  if (!formData) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography>Loading...</Typography>
      </Paper>
    );
  }

  const handleInputChange = (field, value) => {
    if (field === 'DateOfBirth') {
      const formatted = formatDateInput(value);
      setDateInputValue(formatted);
      setFormData((prev) => ({ ...prev, [field]: formatted }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleDateBlur = () => {
    if (dateInputValue && !isValidDate(dateInputValue)) {
      onShowSnackbar('தவறான தேதி வடிவம். dd/mm/yyyy வடிவத்தைப் பயன்படுத்தவும்', 'error');
    }
  };

  const handleSave = async () => {
    if (!formData.Name || formData.Name.trim() === '') {
      setActiveStep(0);
      onShowSnackbar('பெயர் தேவையானது', 'error');
      return;
    }
    if (!formData.DateOfBirth || formData.DateOfBirth.trim() === '') {
      setActiveStep(0);
      onShowSnackbar('பிறந்த தேதி தேவையானது', 'error');
      return;
    }
    if (!isValidDate(formData.DateOfBirth)) {
      setActiveStep(0);
      onShowSnackbar('தவறான தேதி வடிவம். dd/mm/yyyy வடிவத்தைப் பயன்படுத்தவும்', 'error');
      return;
    }
    if (!formData.Gender || formData.Gender.trim() === '') {
      setActiveStep(0);
      onShowSnackbar('பாலினம் தேவையானது', 'error');
      return;
    }
    if (!formData.FatherName || formData.FatherName.trim() === '') {
      setActiveStep(0);
      onShowSnackbar('தந்தை பெயர் தேவையானது', 'error');
      return;
    }

    setIsSaving(true);

    const dataToSave = {
      ...formData,
      DateOfBirth: formatDateForStorage(formData.DateOfBirth),
    };

    if (dataToSave.Height === '' || dataToSave.Height === '0' || Number(dataToSave.Height) === 0) {
      dataToSave.Height = '';
    }

    const sanitizedData = sanitizeProfileData(dataToSave);

    try {
      const result = await window.electronAPI.updateProfile(profile.ProfileID, sanitizedData);
      if (result.success) {
        if (onDataChanged) onDataChanged();
        onShowSnackbar('சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது', 'success');
        onNavigate('view', profile.ProfileID);
      } else {
        onShowSnackbar(result.error || 'பிழை: சுயவிவரத்தை புதுப்பிக்க முடியவில்லை', 'error');
        setIsSaving(false);
      }
    } catch (error) {
      onShowSnackbar('பிழை: ' + error.message, 'error');
      setIsSaving(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" className="tamil-heading">
            சுயவிவரத்தை திருத்தவும்
          </Typography>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: NAVY_TEAL.primary }}>
            {profile.ProfileID} {formData.Name ? `• ${formData.Name}` : ''}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => onNavigate('view', profile.ProfileID)}
        >
          ரத்துசெய்
        </Button>
      </Box>

      {/* 4-Step Horizontal Stepper Tabs */}
      <Paper sx={{ p: 1, display: 'flex', gap: 1, overflowX: 'auto' }}>
        {STEPS.map((step) => {
          const isActive = activeStep === step.id;
          const isDone = activeStep > step.id;
          return (
            <Box
              key={step.id}
              component="button"
              type="button"
              data-testid={`edit-step-${step.id}`}
              onClick={() => setActiveStep(step.id)}
              sx={{
                flex: '1 1 180px',
                minWidth: 170,
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 1.75,
                py: 1.25,
                border: 'none',
                borderRadius: 2,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '0.86rem',
                fontWeight: isActive ? 700 : 600,
                backgroundColor: isActive ? NAVY_TEAL.primarySoft : 'transparent',
                color: isActive ? NAVY_TEAL.primary : NAVY_TEAL.muted,
                whiteSpace: 'nowrap',
                transition: 'background-color 0.15s ease',
                '&:hover': {
                  backgroundColor: isActive ? NAVY_TEAL.primarySoft : NAVY_TEAL.surfaceAlt,
                },
              }}
            >
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  flexShrink: 0,
                  backgroundColor: isActive
                    ? NAVY_TEAL.primary
                    : isDone
                    ? NAVY_TEAL.success
                    : NAVY_TEAL.surfaceAlt,
                  color: isActive || isDone ? '#FFFFFF' : NAVY_TEAL.muted,
                }}
              >
                {isDone ? <Check sx={{ fontSize: 16 }} /> : step.id + 1}
              </Box>
              <span>{step.title}</span>
            </Box>
          );
        })}
      </Paper>

      {/* Step Content Card */}
      <Paper sx={{ p: { xs: 2, md: 3 } }}>
        {activeStep === 0 && (
          <Grid container spacing={2.25}>
            <Grid item xs={12}>
              <Typography variant="h6" className="tamil-text" sx={{ mb: 0.5 }}>
                அடிப்படை &amp; குடும்ப தகவல்கள்
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TamilTextField
                label="பெயர் *"
                value={formData.Name}
                onChange={(e) => handleInputChange('Name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="பிறந்த தேதி"
                value={dateInputValue}
                onChange={(e) => handleInputChange('DateOfBirth', e.target.value)}
                placeholder="dd/mm/yyyy"
                fullWidth
                required
                onBlur={handleDateBlur}
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>பாலினம்</InputLabel>
                <Select
                  value={formData.Gender}
                  onChange={(e) => handleInputChange('Gender', e.target.value)}
                  label="பாலினம்"
                >
                  {GENDERS.map((gender) => (
                    <MenuItem key={gender} value={gender}>
                      {gender}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>தோல் நிறம்</InputLabel>
                <Select
                  value={formData.SkinComplexion}
                  onChange={(e) => handleInputChange('SkinComplexion', e.target.value)}
                  label="தோல் நிறம்"
                >
                  {SKIN_COMPLEXIONS.map((comp) => (
                    <MenuItem key={comp} value={comp}>
                      {comp}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="உயரம் (செ.மீ)"
                type="number"
                value={formData.Height}
                onChange={(e) => handleInputChange('Height', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="தொடர்பு எண்"
                value={formData.ContactNumber}
                onChange={(e) => handleInputChange('ContactNumber', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TamilTextField
                label="தந்தை பெயர் *"
                value={formData.FatherName}
                onChange={(e) => handleInputChange('FatherName', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TamilTextField
                label="தாய் பெயர்"
                value={formData.MotherName}
                onChange={(e) => handleInputChange('MotherName', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.Widower}
                    onChange={(e) => handleInputChange('Widower', e.target.checked)}
                  />
                }
                label="விதவை/விதவர்"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.Divorcee}
                    onChange={(e) => handleInputChange('Divorcee', e.target.checked)}
                  />
                }
                label="விவாகரத்து பெற்றவர்"
              />
            </Grid>
          </Grid>
        )}

        {activeStep === 1 && (
          <Grid container spacing={2.25}>
            <Grid item xs={12}>
              <Typography variant="h6" className="tamil-text" sx={{ mb: 0.5 }}>
                கல்வி, தொழில் &amp; முகவரி
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>கல்வி</InputLabel>
                <Select
                  value={formData.Education || ''}
                  onChange={(e) => handleInputChange('Education', e.target.value)}
                  label="கல்வி"
                >
                  {EDUCATION_OPTIONS.map((edu) => (
                    <MenuItem key={edu} value={edu}>
                      {edu}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TranslatableTextField
                label="கல்வி விவரங்கள்"
                value={formData.EducationDetails}
                onChange={(e) => handleInputChange('EducationDetails', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>தொழில்</InputLabel>
                <Select
                  value={formData.Occupation || ''}
                  onChange={(e) => handleInputChange('Occupation', e.target.value)}
                  label="தொழில்"
                >
                  {OCCUPATION_OPTIONS.map((occ) => (
                    <MenuItem key={occ} value={occ}>
                      {occ}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TamilTextField
                label="தொழில் விவரங்கள்"
                value={formData.OccupationDetails}
                onChange={(e) => handleInputChange('OccupationDetails', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="மாத சம்பளம் (₹)"
                type="number"
                value={formData.Salary}
                onChange={(e) => handleInputChange('Salary', e.target.value)}
                fullWidth
                onFocus={(e) => disablePramukhIME(e.target)}
              />
            </Grid>
            <Grid item xs={12}>
              <TamilTextField
                label="முகவரி"
                value={formData.Address}
                onChange={(e) => handleInputChange('Address', e.target.value)}
                multiline
                rows={3}
              />
            </Grid>
          </Grid>
        )}

        {activeStep === 2 && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="h6" className="tamil-text">
                ஜாதகம்
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={showHoroscope}
                    onChange={(e) => setShowHoroscope(e.target.checked)}
                  />
                }
                label="ஜாதகத் தகவலை சேர்க்கவும்"
              />
            </Box>
            {showHoroscope ? (
              <HoroscopeForm
                horoscope={formData.Horoscope}
                onChange={(horoscope) => handleInputChange('Horoscope', horoscope)}
                dateOfBirth={formatDateForStorage(formData.DateOfBirth)}
              />
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center', backgroundColor: NAVY_TEAL.canvas }}>
                <Typography variant="body2">
                  ஜாதகத் தகவல் சேர்க்க மேல் உள்ள பெட்டியை தேர்ந்தெடுக்கவும்
                </Typography>
              </Paper>
            )}
          </Box>
        )}

        {activeStep === 3 && (
          <Box>
            <Typography variant="h6" className="tamil-text" sx={{ mb: 2 }}>
              புகைப்படங்கள் (அதிகபட்சம் 3)
            </Typography>
            <ImageUpload
              photos={formData.Photos}
              onChange={(photos) => handleInputChange('Photos', photos)}
              maxImages={3}
            />
          </Box>
        )}
      </Paper>

      {/* Sticky Action Footer */}
      <Paper
        sx={{
          px: 2.5,
          py: 1.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap',
          position: 'sticky',
          bottom: 12,
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
        }}
      >
        <Typography variant="caption" sx={{ color: NAVY_TEAL.muted, fontWeight: 600 }}>
          படி {activeStep + 1} / {STEPS.length} • {STEPS[activeStep].title}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={() => onNavigate('view', profile.ProfileID)}>
            ரத்துசெய்
          </Button>
          {activeStep > 0 && (
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={() => setActiveStep((prev) => prev - 1)}
            >
              முந்தைய
            </Button>
          )}
          {activeStep < STEPS.length - 1 && (
            <Button
              variant="outlined"
              endIcon={<ArrowForward />}
              onClick={() => setActiveStep((prev) => prev + 1)}
            >
              அடுத்தது
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSave}
            disabled={isSaving}
            sx={{ px: 3 }}
          >
            {isSaving ? 'சேமிக்கிறது...' : 'சேமி'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default EditProfile;
