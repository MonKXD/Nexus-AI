import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add syncStatus state
const activeTabMatch = `const [activeTab, setActiveTab] = useState<ActiveTab>('ROLE_DASHBOARD');`;
const syncState = `const [activeTab, setActiveTab] = useState<ActiveTab>('ROLE_DASHBOARD');
  const [syncStatus, setSyncStatus] = useState<'SYNCED' | 'CACHED'>('SYNCED');

  // Randomly toggle network instability for demonstration
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.8) {
        setSyncStatus(prev => prev === 'SYNCED' ? 'CACHED' : 'SYNCED');
      }
    }, 15000);
    return () => clearInterval(interval);
  }, []);
`;
code = code.replace(activeTabMatch, syncState);

// Add voice command handler
const handleVoiceMatch = `const handleRoleChange = (role: UserRole) => {`;
const handleVoiceFn = `const handleVoiceCommand = (cmd: string) => {
    if (cmd.includes('open gate') || cmd.includes('gate open')) {
      setGateOpen(true);
      setActiveTab('PHYSICAL_PROTOTYPE');
    } else if (cmd.includes('report leak') || cmd.includes('leak')) {
      setWaterLeakActive(true);
      setWaterTelemetry(prev => ({ ...prev, leakDetected: true }));
      setActiveTab('PHYSICAL_PROTOTYPE');
    } else if (cmd.includes('view analytics') || cmd.includes('analytics')) {
      setActiveTab('EXECUTIVE_ANALYTICS');
    } else if (cmd.includes('security') || cmd.includes('visitor')) {
      setActiveTab('AI_SECURITY');
    } else if (cmd.includes('device') || cmd.includes('iot')) {
      setActiveTab('IOT_MANAGEMENT');
    }
  };

  const handleRoleChange = (role: UserRole) => {`;
code = code.replace(handleVoiceMatch, handleVoiceFn);

// Update Header usage
const headerMatch = `<Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onToggleAICopilot={() => setAiCopilotOpen(!aiCopilotOpen)}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => {}}
        onEmergencyBroadcast={() => {
          setAlerts((prev) => [
            {
              id: \`alert-\${Date.now()}\`,
              type: 'SECURITY',
              severity: 'CRITICAL',
              message: 'EMERGENCY BROADCAST INITIATED BY ' + currentRole,
              timestamp: new Date().toLocaleTimeString(),
              resolved: false,
            },
            ...prev,
          ]);
        }}
        hardwareOnline={hardwareOnline}
      />`;

const newHeader = `<Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onToggleAICopilot={() => setAiCopilotOpen(!aiCopilotOpen)}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => {}}
        onEmergencyBroadcast={() => {
          setAlerts((prev) => [
            {
              id: \`alert-\${Date.now()}\`,
              type: 'SECURITY',
              severity: 'CRITICAL',
              message: 'EMERGENCY BROADCAST INITIATED BY ' + currentRole,
              timestamp: new Date().toLocaleTimeString(),
              resolved: false,
            },
            ...prev,
          ]);
        }}
        hardwareOnline={hardwareOnline}
        syncStatus={syncStatus}
        onVoiceCommand={handleVoiceCommand}
      />`;

code = code.replace(headerMatch, newHeader);

fs.writeFileSync('src/App.tsx', code);
