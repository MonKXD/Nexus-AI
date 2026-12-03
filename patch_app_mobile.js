import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf8');

// add isMobileMenuOpen state
const syncState = `const [activeTab, setActiveTab] = useState<ActiveTab>('ROLE_DASHBOARD');
  const [syncStatus, setSyncStatus] = useState<'SYNCED' | 'CACHED'>('SYNCED');`;

const newSyncState = `const [activeTab, setActiveTab] = useState<ActiveTab>('ROLE_DASHBOARD');
  const [syncStatus, setSyncStatus] = useState<'SYNCED' | 'CACHED'>('SYNCED');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);`;
  
code = code.replace(syncState, newSyncState);

// update handleRoleChange
const handleRoleMatch = `const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    setActiveTab('ROLE_DASHBOARD');
  };`;
const handleRoleNew = `const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    setActiveTab('ROLE_DASHBOARD');
    setIsMobileMenuOpen(false);
  };`;
code = code.replace(handleRoleMatch, handleRoleNew);

// update Header props
const headerMatch = `<Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onToggleAICopilot={() => setAiCopilotOpen(!aiCopilotOpen)}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onEmergencyBroadcast={() => setEmergencyModalOpen(true)}
        hardwareOnline={hardwareOnline}
        syncStatus={syncStatus}
        onVoiceCommand={handleVoiceCommand}
      />`;
const headerNew = `<Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onToggleAICopilot={() => setAiCopilotOpen(!aiCopilotOpen)}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onEmergencyBroadcast={() => setEmergencyModalOpen(true)}
        hardwareOnline={hardwareOnline}
        syncStatus={syncStatus}
        onVoiceCommand={handleVoiceCommand}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />`;
code = code.replace(headerMatch, headerNew);

// update Sidebar props
const sidebarMatch = `<Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          unreadAlertsCount={unreadAlertsCount}
          currentRole={currentRole}
          onRoleChange={handleRoleChange}
        />`;
const sidebarNew = `<Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setIsMobileMenuOpen(false);
          }}
          unreadAlertsCount={unreadAlertsCount}
          currentRole={currentRole}
          onRoleChange={handleRoleChange}
          isMobileMenuOpen={isMobileMenuOpen}
          onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
        />`;
code = code.replace(sidebarMatch, sidebarNew);

fs.writeFileSync('src/App.tsx', code);
