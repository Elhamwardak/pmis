import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Switch } from '../../components/ui/switch';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { 
  Settings, 
  Bell, 
  Shield, 
  Database, 
  Save,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

const Settings = () => {
  const [settings, setSettings] = useState({
    system: {
      siteName: 'Parking Management System',
      timezone: 'UTC',
      currency: 'USD',
      language: 'en',
      maintenanceMode: false
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      lowSpaceAlert: true,
      systemAlerts: true
    },
    security: {
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      requireTwoFactor: false,
      passwordPolicy: 'strong'
    },
    parking: {
      defaultRate: 5.00,
      maxParkingDuration: 24,
      gracePeriod: 15,
      autoExit: true
    }
  });

  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Simulate API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSettings({
      system: {
        siteName: 'Parking Management System',
        timezone: 'UTC',
        currency: 'USD',
        language: 'en',
        maintenanceMode: false
      },
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        lowSpaceAlert: true,
        systemAlerts: true
      },
      security: {
        sessionTimeout: 30,
        maxLoginAttempts: 5,
        requireTwoFactor: false,
        passwordPolicy: 'strong'
      },
      parking: {
        defaultRate: 5.00,
        maxParkingDuration: 24,
        gracePeriod: 15,
        autoExit: true
      }
    });
    setSaved(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">System Settings</h1>
        <div className="flex gap-2">
          <Button onClick={handleReset} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {saved && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">
                Settings saved successfully!
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              System Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="siteName">Site Name</Label>
              <Input
                id="siteName"
                value={settings.system.siteName}
                onChange={(e) => handleSettingChange('system', 'siteName', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="timezone">Timezone</Label>
              <Select 
                value={settings.system.timezone} 
                onValueChange={(value) => handleSettingChange('system', 'timezone', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="EST">Eastern Time</SelectItem>
                  <SelectItem value="PST">Pacific Time</SelectItem>
                  <SelectItem value="GMT">GMT</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="currency">Currency</Label>
              <Select 
                value={settings.system.currency} 
                onValueChange={(value) => handleSettingChange('system', 'currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="maintenanceMode">Maintenance Mode</Label>
              <Switch
                id="maintenanceMode"
                checked={settings.system.maintenanceMode}
                onCheckedChange={(checked) => handleSettingChange('system', 'maintenanceMode', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="emailNotifications">Email Notifications</Label>
              <Switch
                id="emailNotifications"
                checked={settings.notifications.emailNotifications}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'emailNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="smsNotifications">SMS Notifications</Label>
              <Switch
                id="smsNotifications"
                checked={settings.notifications.smsNotifications}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'smsNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="pushNotifications">Push Notifications</Label>
              <Switch
                id="pushNotifications"
                checked={settings.notifications.pushNotifications}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'pushNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="lowSpaceAlert">Low Space Alerts</Label>
              <Switch
                id="lowSpaceAlert"
                checked={settings.notifications.lowSpaceAlert}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'lowSpaceAlert', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="systemAlerts">System Alerts</Label>
              <Switch
                id="systemAlerts"
                checked={settings.notifications.systemAlerts}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'systemAlerts', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Security Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.security.sessionTimeout}
                onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
              />
            </div>

            <div>
              <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
              <Input
                id="maxLoginAttempts"
                type="number"
                value={settings.security.maxLoginAttempts}
                onChange={(e) => handleSettingChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
              />
            </div>

            <div>
              <Label htmlFor="passwordPolicy">Password Policy</Label>
              <Select 
                value={settings.security.passwordPolicy} 
                onValueChange={(value) => handleSettingChange('security', 'passwordPolicy', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weak">Weak</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="strong">Strong</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="requireTwoFactor">Require Two-Factor Auth</Label>
              <Switch
                id="requireTwoFactor"
                checked={settings.security.requireTwoFactor}
                onCheckedChange={(checked) => handleSettingChange('security', 'requireTwoFactor', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Parking Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="w-5 h-5 mr-2" />
              Parking Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="defaultRate">Default Rate (per hour)</Label>
              <Input
                id="defaultRate"
                type="number"
                step="0.01"
                value={settings.parking.defaultRate}
                onChange={(e) => handleSettingChange('parking', 'defaultRate', parseFloat(e.target.value))}
              />
            </div>

            <div>
              <Label htmlFor="maxParkingDuration">Max Parking Duration (hours)</Label>
              <Input
                id="maxParkingDuration"
                type="number"
                value={settings.parking.maxParkingDuration}
                onChange={(e) => handleSettingChange('parking', 'maxParkingDuration', parseInt(e.target.value))}
              />
            </div>

            <div>
              <Label htmlFor="gracePeriod">Grace Period (minutes)</Label>
              <Input
                id="gracePeriod"
                type="number"
                value={settings.parking.gracePeriod}
                onChange={(e) => handleSettingChange('parking', 'gracePeriod', parseInt(e.target.value))}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="autoExit">Auto Exit</Label>
              <Switch
                id="autoExit"
                checked={settings.parking.autoExit}
                onCheckedChange={(checked) => handleSettingChange('parking', 'autoExit', checked)}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="systemLogs">System Logs</Label>
              <Textarea
                id="systemLogs"
                placeholder="System logs will appear here..."
                rows={6}
                readOnly
                value="[INFO] System started successfully\n[INFO] Database connection established\n[INFO] API endpoints loaded\n[INFO] Background jobs started"
              />
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline">Clear Logs</Button>
              <Button variant="outline">Export Logs</Button>
              <Button variant="outline">System Health Check</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings; 