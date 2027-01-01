import React, { useState, useEffect, useRef } from 'react';
import { TextField, Box, InputAdornment } from '@mui/material';
import { Language } from '@mui/icons-material';
import { NAVY_TEAL } from '../theme';

const TranslatableTextField = ({
  label,
  value,
  onChange,
  helperText,
  defaultTamil = false,
  hideHelperText = false,
  InputProps: callerInputProps,
  sx: callerSx,
  onKeyDown: callerOnKeyDown,
  ...props
}) => {
  const [tamilEnabled, setTamilEnabled] = useState(defaultTamil);
  const inputRef = useRef(null);
  const nativeInputRef = useRef(null);
  const isKeymanUpdatingRef = useRef(false);
  const lastSyncedValueRef = useRef(value || '');
  const internalValueRef = useRef(value || '');
  const onChangeRef = useRef(onChange);
  const tamilEnabledRef = useRef(tamilEnabled);
  const [internalValue, setInternalValue] = useState(value || '');

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    tamilEnabledRef.current = tamilEnabled;
  }, [tamilEnabled]);

  const getNativeInput = (element) => {
    if (!element) return null;
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      return element;
    }
    return element.querySelector?.('input') || element.querySelector?.('textarea') || null;
  };

  const applyKeyboardState = (enable, retryCount = 0) => {
    if (!window.keyman) return;

    if (enable) {
      if (!window.tamilKeyboardReady || !window.tamilKeyboardId) {
        if (retryCount < 15) {
          setTimeout(() => applyKeyboardState(enable, retryCount + 1), 250);
        }
        return;
      }

      try {
        window.keyman.setActiveKeyboard(window.tamilKeyboardId);
      } catch (error) {
        if (error.message && (error.message.includes('stub') || error.message.includes('No matching stub'))) {
          if (retryCount < 30) {
            setTimeout(() => applyKeyboardState(enable, retryCount + 1), 500);
          } else {
            console.error('[Keyman] Failed to activate keyboard after retries');
          }
        } else {
          console.error('[Keyman] Activation error:', error);
        }
      }
    } else {
      try {
        window.keyman.setActiveKeyboard('');
      } catch (error) {
        // Ignore errors when disabling
      }
    }
  };

  // Attach Keyman Web ONCE on mount (uses refs so inline onChange never tears down Keyman)
  useEffect(() => {
    let cancelled = false;
    let setupTimer = null;

    const setupKeyman = () => {
      if (cancelled) return;
      if (!inputRef.current || !window.keyman) {
        setupTimer = setTimeout(setupKeyman, 200);
        return;
      }

      const actualInput = getNativeInput(inputRef.current);
      if (!actualInput) {
        setupTimer = setTimeout(setupKeyman, 200);
        return;
      }

      nativeInputRef.current = actualInput;

      try {
        if (actualInput.className && typeof actualInput.className !== 'string') {
          const classList = actualInput.classList;
          if (classList && classList.length > 0) {
            actualInput.className = Array.from(classList).join(' ');
          } else {
            actualInput.className = actualInput.getAttribute('class') || '';
          }
        }

        window.keyman.attachToControl(actualInput);

        const syncValueToReact = (newValue) => {
          if (newValue === lastSyncedValueRef.current) return;

          lastSyncedValueRef.current = newValue;
          internalValueRef.current = newValue;
          isKeymanUpdatingRef.current = true;

          setInternalValue(newValue);

          if (onChangeRef.current) {
            onChangeRef.current({
              target: { value: newValue },
              currentTarget: { value: newValue },
              preventDefault: () => {},
              stopPropagation: () => {},
            });
          }

          setTimeout(() => {
            isKeymanUpdatingRef.current = false;
          }, 50);
        };

        const handleInput = (e) => {
          syncValueToReact(e.target.value || '');
        };
        const handleKeyDown = () => {
          setTimeout(() => {
            const currentValue = actualInput.value || '';
            if (currentValue !== lastSyncedValueRef.current) {
              syncValueToReact(currentValue);
            }
          }, 0);
        };
        const handleKeyUp = () => {
          setTimeout(() => {
            const currentValue = actualInput.value || '';
            if (currentValue !== lastSyncedValueRef.current) {
              syncValueToReact(currentValue);
            }
          }, 10);
        };
        const handleBlur = () => {
          const currentValue = actualInput.value || '';
          if (currentValue !== lastSyncedValueRef.current) {
            syncValueToReact(currentValue);
          }
        };
        const handleFocus = () => {
          setTimeout(() => {
            applyKeyboardState(tamilEnabledRef.current);
          }, 50);
        };

        actualInput.addEventListener('input', handleInput, true);
        actualInput.addEventListener('keydown', handleKeyDown, true);
        actualInput.addEventListener('keyup', handleKeyUp, true);
        actualInput.addEventListener('blur', handleBlur, true);
        actualInput.addEventListener('focus', handleFocus);

        const valueMonitor = setInterval(() => {
          if (nativeInputRef.current && !isKeymanUpdatingRef.current) {
            const currentValue = nativeInputRef.current.value || '';
            if (currentValue !== lastSyncedValueRef.current && currentValue !== internalValueRef.current) {
              syncValueToReact(currentValue);
            }
          }
        }, 100);

        actualInput._keymanCleanup = () => {
          clearInterval(valueMonitor);
          actualInput.removeEventListener('input', handleInput, true);
          actualInput.removeEventListener('keydown', handleKeyDown, true);
          actualInput.removeEventListener('keyup', handleKeyUp, true);
          actualInput.removeEventListener('blur', handleBlur, true);
          actualInput.removeEventListener('focus', handleFocus);
        };

        if (document.activeElement === actualInput) {
          applyKeyboardState(tamilEnabledRef.current);
        }
      } catch (error) {
        console.error('[Keyman] Error attaching Keyman Web:', error);
      }
    };

    setupTimer = setTimeout(setupKeyman, 300);

    return () => {
      cancelled = true;
      if (setupTimer) clearTimeout(setupTimer);
      if (nativeInputRef.current && nativeInputRef.current._keymanCleanup) {
        nativeInputRef.current._keymanCleanup();
        delete nativeInputRef.current._keymanCleanup;
      }
    };
  }, []);

  // Sync external value changes (including Clear button resetting value to '')
  useEffect(() => {
    const propValue = value || '';
    if (nativeInputRef.current && !isKeymanUpdatingRef.current) {
      const currentDomValue = nativeInputRef.current.value || '';
      if (propValue === '' && currentDomValue !== '') {
        nativeInputRef.current.value = '';
        internalValueRef.current = '';
        lastSyncedValueRef.current = '';
        setInternalValue('');
      } else if (propValue !== lastSyncedValueRef.current && currentDomValue === lastSyncedValueRef.current) {
        nativeInputRef.current.value = propValue;
        internalValueRef.current = propValue;
        lastSyncedValueRef.current = propValue;
        setInternalValue(propValue);
      } else if (currentDomValue !== propValue && propValue !== internalValueRef.current) {
        internalValueRef.current = currentDomValue;
        lastSyncedValueRef.current = currentDomValue;
        setInternalValue(currentDomValue);
      }
    } else if (!nativeInputRef.current && propValue !== internalValueRef.current) {
      internalValueRef.current = propValue;
      lastSyncedValueRef.current = propValue;
      setInternalValue(propValue);
    }
  }, [value]);

  // Apply keyboard state immediately when toggled while focused
  useEffect(() => {
    if (nativeInputRef.current && document.activeElement === nativeInputRef.current) {
      applyKeyboardState(tamilEnabled);
    }
  }, [tamilEnabled]);

  const toggleTamil = () => {
    if (nativeInputRef.current) {
      const currentValue = nativeInputRef.current.value || '';
      if (currentValue !== lastSyncedValueRef.current && onChangeRef.current) {
        lastSyncedValueRef.current = currentValue;
        internalValueRef.current = currentValue;
        setInternalValue(currentValue);
        onChangeRef.current({
          target: { value: currentValue },
          currentTarget: { value: currentValue },
          preventDefault: () => {},
          stopPropagation: () => {},
        });
      }
    }
    setTamilEnabled((prev) => !prev);
  };

  const handleReactChange = (e) => {
    const newValue = e.target.value;
    internalValueRef.current = newValue;
    lastSyncedValueRef.current = newValue;
    setInternalValue(newValue);

    if (onChangeRef.current) {
      onChangeRef.current(e);
    }

    if (nativeInputRef.current && nativeInputRef.current.value !== newValue) {
      nativeInputRef.current.value = newValue;
    }
  };

  const handleKeyDown = (e) => {
    if (e.altKey && e.key && e.key.toLowerCase() === 't') {
      e.preventDefault();
      toggleTamil();
    }
    if (callerOnKeyDown) {
      callerOnKeyDown(e);
    }
  };

  const mergedInputProps = {
    ...callerInputProps,
    endAdornment: (
      <InputAdornment position="end">
        {callerInputProps?.endAdornment}
        <Box
          component="button"
          type="button"
          data-testid="tamil-toggle-btn"
          title="Alt+T — தமிழ் / English"
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleTamil}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.4,
            px: 1,
            py: 0.35,
            borderRadius: 1.5,
            border: `1px solid ${tamilEnabled ? NAVY_TEAL.accent : NAVY_TEAL.border}`,
            backgroundColor: tamilEnabled ? NAVY_TEAL.accentSoft : NAVY_TEAL.surfaceAlt,
            color: tamilEnabled ? NAVY_TEAL.success : NAVY_TEAL.muted,
            fontFamily: 'inherit',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease',
            '&:hover': {
              backgroundColor: tamilEnabled ? '#D1EFEA' : '#E2E8F0',
            },
          }}
        >
          <Language sx={{ fontSize: 14 }} />
          <span>{tamilEnabled ? 'தமிழ்' : 'EN'}</span>
        </Box>
      </InputAdornment>
    ),
  };

  const mergedSx = [
    {
      '& .MuiOutlinedInput-root': {
        '&.Mui-focused fieldset': {
          borderColor: tamilEnabled ? NAVY_TEAL.accent : NAVY_TEAL.primary,
          borderWidth: tamilEnabled ? 2 : 1,
        },
      },
    },
    ...(Array.isArray(callerSx) ? callerSx : callerSx ? [callerSx] : []),
  ];

  return (
    <TextField
      inputRef={inputRef}
      label={label}
      value={internalValue}
      onChange={handleReactChange}
      onKeyDown={handleKeyDown}
      fullWidth
      helperText={
        hideHelperText
          ? undefined
          : helperText ||
            (tamilEnabled
              ? 'தமிழ் தட்டச்சு இயக்கப்பட்டது (Alt+T மாற்றி)'
              : 'தமிழ் / EN பொத்தானை அல்லது Alt+T அழுத்தவும்')
      }
      InputProps={mergedInputProps}
      sx={mergedSx}
      {...props}
    />
  );
};

export default TranslatableTextField;
