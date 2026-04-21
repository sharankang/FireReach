const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function handleJsonResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail || `API error: ${response.status}`);
  }
  return await response.json();
}

export async function healthCheck() {
  const response = await fetch(`${API_URL}/health`);
  return await handleJsonResponse(response);
}

export async function getConfigStatus() {
  const response = await fetch(`${API_URL}/config/status`);
  return await handleJsonResponse(response);
}

export async function sendTestEmail(toEmail) {
  const response = await fetch(`${API_URL}/email/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to_email: toEmail }),
  });
  return await handleJsonResponse(response);
}

export async function suggestCompanies(icp) {
  const response = await fetch(`${API_URL}/companies/suggest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ icp }),
  });
  return await handleJsonResponse(response);
}

export async function runAgent(payload) {
  try {
    const response = await fetch(`${API_URL}/run-agent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    return await handleJsonResponse(response);
  } catch (error) {
    console.error('Error running agent:', error);
    throw error;
  }
}
