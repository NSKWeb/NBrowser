const BASE_URL = 'http://localhost:4000/api';

let authToken: string | null = localStorage.getItem('auth_token');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
}

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
    ...options.headers,
  } as any;

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      // Handle unauthorized
      setAuthToken(null);
    }
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
}

export const api = {
  auth: {
    login: async (credentials: any) => {
      const data = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      if (data.status === 'success' && data.data.token) {
        setAuthToken(data.data.token);
      }
      return data;
    },
    me: () => fetchWithAuth('/auth/me'),
  },
  profiles: {
    list: async () => {
      const data = await fetchWithAuth('/profiles');
      return data.data.profiles;
    },
    get: async (id: string) => {
      const data = await fetchWithAuth(`/profiles/${id}`);
      return data.data.profile;
    },
    create: async (profileData: any) => {
      const data = await fetchWithAuth('/profiles', {
        method: 'POST',
        body: JSON.stringify(profileData),
      });
      return data.data.profile;
    },
    update: async (id: string, profileData: any) => {
      const data = await fetchWithAuth(`/profiles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });
      return data.data.profile;
    },
    delete: async (id: string) => {
      return fetchWithAuth(`/profiles/${id}`, {
        method: 'DELETE',
      });
    },
  },
  automations: {
    list: async () => {
      const data = await fetchWithAuth('/automations');
      return data.data.automations;
    },
    get: async (id: string) => {
      const data = await fetchWithAuth(`/automations/${id}`);
      return data.data.automation;
    },
    create: async (automationData: any) => {
      const data = await fetchWithAuth('/automations', {
        method: 'POST',
        body: JSON.stringify(automationData),
      });
      return data.data.automation;
    },
    update: async (id: string, automationData: any) => {
      const data = await fetchWithAuth(`/automations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(automationData),
      });
      return data.data.automation;
    },
    delete: async (id: string) => {
      return fetchWithAuth(`/automations/${id}`, {
        method: 'DELETE',
      });
    },
    run: async (id: string, options: any = {}) => {
      return fetchWithAuth(`/automations/${id}/run`, {
        method: 'POST',
        body: JSON.stringify({ options }),
      });
    },
    getActions: async (id: string) => {
      const data = await fetchWithAuth(`/automations/${id}/actions`);
      return data.data.actions;
    }
  }
};
