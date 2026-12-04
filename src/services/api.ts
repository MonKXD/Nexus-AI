import { apiUrl } from '../platform/apiBase';

export interface AIModelOption {
  id: string;
  name: string;
  badge?: string;
  speed?: string;
  isDefault?: boolean;
}

export interface AIProviderOption {
  id: 'gemini' | 'openai';
  name: string;
  company: string;
  hasKey: boolean;
  badge: string;
  models: AIModelOption[];
}

export interface AIModelsResponse {
  activeProvider: 'gemini' | 'openai';
  providers: AIProviderOption[];
}

export async function sendAIChatMessage(
  prompt: string,
  userRole: string,
  appContext?: any,
  provider?: 'gemini' | 'openai' | 'auto',
  modelId?: string
) {
  try {
    const res = await fetch(apiUrl('/api/ai/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, userRole, appContext, provider, modelId }),
    });
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    return await res.json();
  } catch (err: any) {
    console.warn('API Call Error, falling back to client handling:', err);
    return null;
  }
}

export async function fetchAIModelProviders(): Promise<AIModelsResponse | null> {
  try {
    const res = await fetch(apiUrl('/api/ai/models'));
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function fetchAIPrediction(
  utilityType: 'WATER' | 'ELECTRICITY',
  provider?: 'gemini' | 'openai',
  modelId?: string
) {
  try {
    const res = await fetch(apiUrl('/api/ai/predict'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utilityType, provider, modelId }),
    });
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    return await res.json();
  } catch (err) {
    return {
      forecast: `### AI ${utilityType} Forecast (Fallback)\n- Daily consumption expected to stay within normal baseline\n- Peak window: 07:00 AM - 09:30 AM\n- Recommended savings: Shift pump scheduling to 02:00 AM.`
    };
  }
}

export async function fetchHardwareState() {
  try {
    const res = await fetch(apiUrl('/api/hardware/state'));
    if (!res.ok) throw new Error('Failed to fetch hardware state');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function controlGate(action: 'OPEN' | 'CLOSE') {
  try {
    const res = await fetch(apiUrl('/api/hardware/gate-control'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

export async function controlPump(action: 'START' | 'STOP') {
  try {
    const res = await fetch(apiUrl('/api/hardware/pump-control'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

export async function sendTelemetryUpdate(controller: string, readings: Record<string, any>) {
  try {
    const res = await fetch(apiUrl('/api/hardware/telemetry'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ controller, readings }),
    });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

// -------------------------------------------------------------------
// AI Camera Feeds & Remote Device Pairing Client APIs
// -------------------------------------------------------------------

export interface CameraRelayPayload {
  cameraId: string;
  frameDataUrl: string;
  cameraName?: string;
  location?: string;
  assignedTower?: string;
  fps?: number;
}

export async function sendCameraFrame(payload: CameraRelayPayload) {
  try {
    const res = await fetch(apiUrl('/api/camera/frame'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

export async function fetchCameraStreams() {
  try {
    const res = await fetch(apiUrl('/api/camera/streams'));
    if (!res.ok) throw new Error('Failed to fetch camera streams');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function fetchSingleCameraStream(camId: string) {
  try {
    const res = await fetch(apiUrl(`/api/camera/stream/${encodeURIComponent(camId)}`));
    if (!res.ok) throw new Error('Failed to fetch camera stream');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function verifyCameraPairPin(pairPin: string) {
  try {
    const res = await fetch(apiUrl('/api/camera/pair-verify'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairPin }),
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: 'Network connection failed' };
  }
}

export async function updateCameraRelayStatus(cameraId: string, status: 'ONLINE' | 'OFFLINE' | 'WAITING_DEVICE') {
  try {
    const res = await fetch(apiUrl('/api/camera/status'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cameraId, status }),
    });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

