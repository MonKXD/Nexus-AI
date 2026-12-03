import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf8');

const headerMatch = `<Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        onToggleAICopilot={() => setAiCopilotOpen(!aiCopilotOpen)}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onEmergencyBroadcast={() => setEmergencyModalOpen(true)}
        hardwareOnline={hardwareOnline}
      />`;

const newHeader = `<Header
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

code = code.replace(headerMatch, newHeader);

fs.writeFileSync('src/App.tsx', code);
