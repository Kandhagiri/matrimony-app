import React, { useState, useEffect, useCallback } from 'react';
import { ThemeProvider, CssBaseline, Snackbar, Alert } from '@mui/material';
import './App.css';
import appTheme from './theme';
import { initializePramukhIME } from './utils/tamilTransliteration';
import logger from './utils/logger';
import AppLayout from './components/AppLayout';
import MainMenu from './components/MainMenu';
import NewRecordForm from './components/NewRecordForm';
import EditProfile from './components/EditProfile';
import ProfileView from './components/ProfileView';
import SearchPage from './components/SearchPage';
import YearlyReport from './components/YearlyReport';
import BackupRestore from './components/BackupRestore';
import AddressPrint from './components/AddressPrint';

const INITIAL_SEARCH_CRITERIA = {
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

function App() {
  const [currentPage, setCurrentPage] = useState('main');
  const [profileReturnPage, setProfileReturnPage] = useState('main');
  const [searchCriteria, setSearchCriteria] = useState(INITIAL_SEARCH_CRITERIA);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [profileCount, setProfileCount] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const loadProfileCount = useCallback(async () => {
    try {
      if (window.electronAPI && typeof window.electronAPI.getProfiles === 'function') {
        const result = await window.electronAPI.getProfiles();
        if (result && result.success && Array.isArray(result.data)) {
          setProfileCount(result.data.length);
        }
      }
    } catch (error) {
      logger.warn('Failed to load profile count:', error);
    }
  }, []);

  useEffect(() => {
    loadProfileCount();
  }, [loadProfileCount]);

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 50;

    const initPramukhIME = () => {
      if (
        typeof window !== 'undefined' &&
        window.pramukhIME &&
        typeof window.pramukhIME.setLanguage === 'function' &&
        (window.pramukhIMEReady === true || window.pramukhIMEReady === undefined)
      ) {
        logger.info('PramukhIME found and ready, initializing...');
        setTimeout(() => {
          initializePramukhIME();
        }, 100);
      } else if (retryCount < maxRetries) {
        retryCount++;
        setTimeout(initPramukhIME, 100);
      } else {
        logger.warn('PramukhIME not available after max retries. It may not be loaded properly.');
      }
    };

    setTimeout(initPramukhIME, 200);
  }, []);

  const handleShowSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const navigate = (page, profile = null, options = null) => {
    if (page === 'view' || page === 'edit') {
      // Preserve the caller (e.g. 'search' or 'main') across view <-> edit transitions
      if (currentPage !== 'view' && currentPage !== 'edit') {
        setProfileReturnPage(currentPage);
      }
    } else if (page === 'main') {
      setProfileReturnPage('main');
      setSearchCriteria(INITIAL_SEARCH_CRITERIA);
    }

    if (page === 'search' && options && options.searchQuery !== undefined) {
      setSearchCriteria({
        ...INITIAL_SEARCH_CRITERIA,
        query: options.searchQuery,
      });
    }

    setCurrentPage(page);
    setSelectedProfile(profile);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'main':
        return <MainMenu onNavigate={navigate} onDataChanged={loadProfileCount} />;
      case 'new':
        return (
          <NewRecordForm
            onNavigate={navigate}
            onShowSnackbar={handleShowSnackbar}
            onDataChanged={loadProfileCount}
          />
        );
      case 'edit':
        return (
          <EditProfile
            profile={selectedProfile}
            onNavigate={navigate}
            onShowSnackbar={handleShowSnackbar}
            onDataChanged={loadProfileCount}
            returnPage={profileReturnPage}
          />
        );
      case 'view':
        return (
          <ProfileView
            profileId={selectedProfile?.ProfileID || selectedProfile}
            onNavigate={navigate}
            onShowSnackbar={handleShowSnackbar}
            previousPage={profileReturnPage}
            onDataChanged={loadProfileCount}
          />
        );
      case 'search':
        return (
          <SearchPage
            onNavigate={navigate}
            criteria={searchCriteria}
            onCriteriaChange={setSearchCriteria}
            onDataChanged={loadProfileCount}
          />
        );
      case 'report':
        return <YearlyReport onNavigate={navigate} />;
      case 'backup':
        return (
          <BackupRestore
            onShowSnackbar={handleShowSnackbar}
            onNavigate={navigate}
            profileCount={profileCount}
          />
        );
      case 'address':
        return <AddressPrint onNavigate={navigate} />;
      default:
        return <MainMenu onNavigate={navigate} onDataChanged={loadProfileCount} />;
    }
  };

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <div className="app-container">
        <AppLayout
          currentPage={currentPage}
          profileReturnPage={profileReturnPage}
          profileCount={profileCount}
          onNavigate={navigate}
        >
          {renderPage()}
        </AppLayout>
      </div>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default App;
