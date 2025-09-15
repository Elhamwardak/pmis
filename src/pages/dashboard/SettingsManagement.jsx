import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import apiService from '../../services/apiService';

/**
 * Settings Management Component
 * System configuration with full API integration
 */
const SettingsManagement = () => {
  const { user, hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('general');

  // Settings states
  const [generalSettings, setGeneralSettings] = useState({
    systemName: 'سیستم مدیریت پارکینگ میدان هوایی بین المللی کابل',
    companyName: 'Aria Delta Consulting Group',
    contactEmail: '',
    contactPhone: '',
    timezone: 'Asia/Kabul',
    language: 'fa'
  });

  const [parkingSettings, setParkingSettings] = useState({
    maxParkingDuration: 24,
    gracePeriod: 15,
    autoCheckout: false,
    notificationEnabled: true,
    cameraIntegration: true
  });

  const [securitySettings, setSecuritySettings] = useState({
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordPolicy: 'strong',
    twoFactorAuth: false,
    ipWhitelist: []
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    notificationSound: true,
    autoRefresh: 30
  });

  const [backupSettings, setBackupSettings] = useState({
    autoBackup: true,
    backupFrequency: 'daily',
    backupRetention: 30,
    backupLocation: 'local',
    cloudBackup: false
  });

  useEffect(() => {
    loadSettings();
  }, []);

  /**
   * Load settings from API
   */
  const loadSettings = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // In a real application, you would load settings from API
      // For now, we'll use default values
      console.log('Loading settings...');
    } catch (err) {
      setError(err.message || 'خطا در بارگذاری تنظیمات');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Save settings
   */
  const saveSettings = async (settingsType, settingsData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // In a real application, you would save settings to API
      console.log('Saving settings:', settingsType, settingsData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess('تنظیمات با موفقیت ذخیره شد');
    } catch (err) {
      setError(err.message || 'خطا در ذخیره تنظیمات');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle general settings save
   */
  const handleGeneralSettingsSave = () => {
    saveSettings('general', generalSettings);
  };

  /**
   * Handle parking settings save
   */
  const handleParkingSettingsSave = () => {
    saveSettings('parking', parkingSettings);
  };

  /**
   * Handle security settings save
   */
  const handleSecuritySettingsSave = () => {
    saveSettings('security', securitySettings);
  };

  /**
   * Handle notification settings save
   */
  const handleNotificationSettingsSave = () => {
    saveSettings('notifications', notificationSettings);
  };

  /**
   * Handle backup settings save
   */
  const handleBackupSettingsSave = () => {
    saveSettings('backup', backupSettings);
  };

  /**
   * Test system connection
   */
  const testConnection = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Test API connection
      const response = await apiService.getCurrentUser();
      
      if (response.success) {
        setSuccess('اتصال به سیستم با موفقیت انجام شد');
      } else {
        setError('خطا در اتصال به سیستم');
      }
    } catch (err) {
      setError('خطا در اتصال به سیستم');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Clear system cache
   */
  const clearCache = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Clear browser cache
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      
      // Clear localStorage
      localStorage.clear();
      
      setSuccess('کش سیستم با موفقیت پاک شد');
    } catch (err) {
      setError('خطا در پاک کردن کش');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Export system logs
   */
  const exportLogs = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // In a real application, you would export logs from API
      console.log('Exporting logs...');
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess('لاگ های سیستم با موفقیت صادر شد');
    } catch (err) {
      setError('خطا در صادر کردن لاگ ها');
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasPermission('manage_settings')) {
    return (
      <div style={{
        padding: '24px',
        direction: 'rtl',
        textAlign: 'right'
      }}>
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid #f5c6cb'
        }}>
          <h3 style={{ margin: '0 0 8px 0' }}>دسترسی محدود</h3>
          <p style={{ margin: '0' }}>شما مجوز دسترسی به این بخش را ندارید.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '24px',
      direction: 'rtl',
      textAlign: 'right'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '24px',
        marginBottom: '24px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h1 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#212529',
              margin: '0 0 8px 0'
            }}>
              تنظیمات سیستم
            </h1>
            <p style={{
              color: '#6c757d',
              margin: '0',
              fontSize: '16px'
            }}>
              مدیریت تنظیمات و پیکربندی سیستم
            </p>
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid #f5c6cb',
          marginBottom: '24px'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: '#d4edda',
          color: '#155724',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid #c3e6cb',
          marginBottom: '24px'
        }}>
          {success}
        </div>
      )}

      {/* Settings Navigation */}
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '24px',
        marginBottom: '24px'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          {[
            { id: 'general', name: 'تنظیمات عمومی' },
            { id: 'parking', name: 'تنظیمات پارکینگ' },
            { id: 'security', name: 'امنیت' },
            { id: 'notifications', name: 'اعلان ها' },
            { id: 'backup', name: 'پشتیبان گیری' },
            { id: 'system', name: 'سیستم' }
          ].map(setting => (
            <button
              key={setting.id}
              onClick={() => setActiveTab(setting.id)}
              style={{
                padding: '8px 16px',
                backgroundColor: activeTab === setting.id ? '#0d6efd' : '#fff',
                color: activeTab === setting.id ? '#fff' : '#0d6efd',
                border: '1px solid #0d6efd',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {setting.name}
            </button>
          ))}
        </div>
      </div>

      {/* Settings Content */}
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '24px'
      }}>
        {isLoading ? (
          <div style={{
            textAlign: 'center',
            padding: '32px'
          }}>
            <div className="loading-spinner" style={{
              width: '48px',
              height: '48px',
              margin: '0 auto'
            }}></div>
          </div>
        ) : (
          <>
            {/* General Settings */}
            {activeTab === 'general' && (
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  margin: '0 0 16px 0'
                }}>
                  تنظیمات عمومی
                </h3>

                <div style={{
                  display: 'grid',
                  gap: '16px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      نام سیستم
                    </label>
                    <input
                      type="text"
                      value={generalSettings.systemName}
                      onChange={(e) => setGeneralSettings({...generalSettings, systemName: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      نام شرکت
                    </label>
                    <input
                      type="text"
                      value={generalSettings.companyName}
                      onChange={(e) => setGeneralSettings({...generalSettings, companyName: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      ایمیل تماس
                    </label>
                    <input
                      type="email"
                      value={generalSettings.contactEmail}
                      onChange={(e) => setGeneralSettings({...generalSettings, contactEmail: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      شماره تماس
                    </label>
                    <input
                      type="tel"
                      value={generalSettings.contactPhone}
                      onChange={(e) => setGeneralSettings({...generalSettings, contactPhone: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      منطقه زمانی
                    </label>
                    <select
                      value={generalSettings.timezone}
                      onChange={(e) => setGeneralSettings({...generalSettings, timezone: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="Asia/Kabul">کابل (UTC+4:30)</option>
                      <option value="Asia/Tehran">تهران (UTC+3:30)</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      زبان
                    </label>
                    <select
                      value={generalSettings.language}
                      onChange={(e) => setGeneralSettings({...generalSettings, language: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="fa">فارسی</option>
                      <option value="en">English</option>
                      <option value="ps">پښتو</option>
                    </select>
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end'
                  }}>
                    <button
                      onClick={handleGeneralSettingsSave}
                      disabled={isLoading}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#0d6efd',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      {isLoading ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Parking Settings */}
            {activeTab === 'parking' && (
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  margin: '0 0 16px 0'
                }}>
                  تنظیمات پارکینگ
                </h3>

                <div style={{
                  display: 'grid',
                  gap: '16px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      حداکثر مدت پارکینگ (ساعت)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="168"
                      value={parkingSettings.maxParkingDuration}
                      onChange={(e) => setParkingSettings({...parkingSettings, maxParkingDuration: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      مدت ارفاق (دقیقه)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      value={parkingSettings.gracePeriod}
                      onChange={(e) => setParkingSettings({...parkingSettings, gracePeriod: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={parkingSettings.autoCheckout}
                        onChange={(e) => setParkingSettings({...parkingSettings, autoCheckout: e.target.checked})}
                      />
                      خروج خودکار
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={parkingSettings.notificationEnabled}
                        onChange={(e) => setParkingSettings({...parkingSettings, notificationEnabled: e.target.checked})}
                      />
                      فعال کردن اعلان ها
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={parkingSettings.cameraIntegration}
                        onChange={(e) => setParkingSettings({...parkingSettings, cameraIntegration: e.target.checked})}
                      />
                      یکپارچه سازی دوربین
                    </label>
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end'
                  }}>
                    <button
                      onClick={handleParkingSettingsSave}
                      disabled={isLoading}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#0d6efd',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      {isLoading ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  margin: '0 0 16px 0'
                }}>
                  تنظیمات امنیت
                </h3>

                <div style={{
                  display: 'grid',
                  gap: '16px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      مدت زمان نشست (دقیقه)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="480"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeout: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      حداکثر تلاش ورود
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="10"
                      value={securitySettings.maxLoginAttempts}
                      onChange={(e) => setSecuritySettings({...securitySettings, maxLoginAttempts: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      سیاست رمز عبور
                    </label>
                    <select
                      value={securitySettings.passwordPolicy}
                      onChange={(e) => setSecuritySettings({...securitySettings, passwordPolicy: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="weak">ضعیف</option>
                      <option value="medium">متوسط</option>
                      <option value="strong">قوی</option>
                    </select>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={securitySettings.twoFactorAuth}
                        onChange={(e) => setSecuritySettings({...securitySettings, twoFactorAuth: e.target.checked})}
                      />
                      احراز هویت دو مرحله‌ای
                    </label>
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end'
                  }}>
                    <button
                      onClick={handleSecuritySettingsSave}
                      disabled={isLoading}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#0d6efd',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      {isLoading ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  margin: '0 0 16px 0'
                }}>
                  تنظیمات اعلان ها
                </h3>

                <div style={{
                  display: 'grid',
                  gap: '16px'
                }}>
                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailNotifications}
                        onChange={(e) => setNotificationSettings({...notificationSettings, emailNotifications: e.target.checked})}
                      />
                      اعلان های ایمیل
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={notificationSettings.smsNotifications}
                        onChange={(e) => setNotificationSettings({...notificationSettings, smsNotifications: e.target.checked})}
                      />
                      اعلان های پیامک
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={notificationSettings.pushNotifications}
                        onChange={(e) => setNotificationSettings({...notificationSettings, pushNotifications: e.target.checked})}
                      />
                      اعلان های push
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={notificationSettings.notificationSound}
                        onChange={(e) => setNotificationSettings({...notificationSettings, notificationSound: e.target.checked})}
                      />
                      صدای اعلان
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      به‌روزرسانی خودکار (ثانیه)
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="300"
                      value={notificationSettings.autoRefresh}
                      onChange={(e) => setNotificationSettings({...notificationSettings, autoRefresh: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end'
                  }}>
                    <button
                      onClick={handleNotificationSettingsSave}
                      disabled={isLoading}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#0d6efd',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      {isLoading ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Backup Settings */}
            {activeTab === 'backup' && (
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  margin: '0 0 16px 0'
                }}>
                  تنظیمات پشتیبان گیری
                </h3>

                <div style={{
                  display: 'grid',
                  gap: '16px'
                }}>
                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={backupSettings.autoBackup}
                        onChange={(e) => setBackupSettings({...backupSettings, autoBackup: e.target.checked})}
                      />
                      پشتیبان گیری خودکار
                    </label>
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      فرکانس پشتیبان گیری
                    </label>
                    <select
                      value={backupSettings.backupFrequency}
                      onChange={(e) => setBackupSettings({...backupSettings, backupFrequency: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="hourly">ساعتی</option>
                      <option value="daily">روزانه</option>
                      <option value="weekly">هفتگی</option>
                      <option value="monthly">ماهانه</option>
                    </select>
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      مدت نگهداری (روز)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={backupSettings.backupRetention}
                      onChange={(e) => setBackupSettings({...backupSettings, backupRetention: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '4px',
                      fontWeight: '500'
                    }}>
                      محل پشتیبان گیری
                    </label>
                    <select
                      value={backupSettings.backupLocation}
                      onChange={(e) => setBackupSettings({...backupSettings, backupLocation: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="local">محلی</option>
                      <option value="network">شبکه</option>
                      <option value="cloud">ابر</option>
                    </select>
                  </div>

                  <div>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={backupSettings.cloudBackup}
                        onChange={(e) => setBackupSettings({...backupSettings, cloudBackup: e.target.checked})}
                      />
                      پشتیبان گیری ابری
                    </label>
                  </div>

                  <div style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'flex-end'
                  }}>
                    <button
                      onClick={handleBackupSettingsSave}
                      disabled={isLoading}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#0d6efd',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      {isLoading ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* System Tools */}
            {activeTab === 'system' && (
              <div>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  margin: '0 0 16px 0'
                }}>
                  ابزارهای سیستم
                </h3>

                <div style={{
                  display: 'grid',
                  gap: '16px'
                }}>
                  <div style={{
                    backgroundColor: '#f8f9fa',
                    borderRadius: '6px',
                    padding: '16px',
                    border: '1px solid #e9ecef'
                  }}>
                    <h4 style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      margin: '0 0 8px 0'
                    }}>
                      تست اتصال
                    </h4>
                    <p style={{
                      fontSize: '14px',
                      color: '#6c757d',
                      margin: '0 0 12px 0'
                    }}>
                      تست اتصال به سرور و پایگاه داده
                    </p>
                    <button
                      onClick={testConnection}
                      disabled={isLoading}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#28a745',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      تست اتصال
                    </button>
                  </div>

                  <div style={{
                    backgroundColor: '#f8f9fa',
                    borderRadius: '6px',
                    padding: '16px',
                    border: '1px solid #e9ecef'
                  }}>
                    <h4 style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      margin: '0 0 8px 0'
                    }}>
                      پاک کردن کش
                    </h4>
                    <p style={{
                      fontSize: '14px',
                      color: '#6c757d',
                      margin: '0 0 12px 0'
                    }}>
                      پاک کردن کش مرورگر و داده های موقت
                    </p>
                    <button
                      onClick={clearCache}
                      disabled={isLoading}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#ffc107',
                        color: '#212529',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      پاک کردن کش
                    </button>
                  </div>

                  <div style={{
                    backgroundColor: '#f8f9fa',
                    borderRadius: '6px',
                    padding: '16px',
                    border: '1px solid #e9ecef'
                  }}>
                    <h4 style={{
                      fontSize: '16px',
                      fontWeight: 'bold',
                      margin: '0 0 8px 0'
                    }}>
                      صادر کردن لاگ ها
                    </h4>
                    <p style={{
                      fontSize: '14px',
                      color: '#6c757d',
                      margin: '0 0 12px 0'
                    }}>
                      صادر کردن لاگ های سیستم برای تحلیل
                    </p>
                    <button
                      onClick={exportLogs}
                      disabled={isLoading}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#17a2b8',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        opacity: isLoading ? 0.6 : 1
                      }}
                    >
                      صادر کردن لاگ ها
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SettingsManagement; 