/**
 * Canva Connect API Integration
 * Base URL: https://api.canva.com/rest/v1
 * Auth: OAuth 2.0
 * 
 * Key capabilities:
 * - Create designs from brand templates (autofill)
 * - Export designs to multiple formats
 * - Upload assets
 * - Manage folders and designs
 */

export class CanvaClient {
  private baseUrl = 'https://api.canva.com/rest/v1';
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(`Canva API Error: ${response.status} - ${JSON.stringify(error)}`);
    }

    return response.json();
  }

  // ─── DESIGNS ──────────────────────────────────────────────────
  
  async createDesign(params: {
    design_type?: string;
    title?: string;
    width?: number;
    height?: number;
  }) {
    return this.request('/designs', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async listDesigns(params?: { limit?: number; continuation?: string }) {
    const query = new URLSearchParams();
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.continuation) query.set('continuation', params.continuation);
    return this.request(`/designs?${query.toString()}`);
  }

  async getDesign(designId: string) {
    return this.request(`/designs/${designId}`);
  }

  async deleteDesign(designId: string) {
    return this.request(`/designs/${designId}`, { method: 'DELETE' });
  }

  // ─── AUTOFILL (Template-based design generation) ──────────────
  
  async autofillDesign(params: {
    brand_template_id: string;
    title?: string;
    data: Record<string, {
      type: 'text' | 'image';
      text?: string;
      asset_id?: string;
      image_url?: string;
    }>;
  }) {
    return this.request('/autofills', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getAutofillJob(jobId: string) {
    return this.request(`/autofills/${jobId}`);
  }

  // ─── BRAND TEMPLATES ──────────────────────────────────────────
  
  async listBrandTemplates(params?: { limit?: number; continuation?: string }) {
    const query = new URLSearchParams();
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.continuation) query.set('continuation', params.continuation);
    return this.request(`/brand-templates?${query.toString()}`);
  }

  async getBrandTemplate(templateId: string) {
    return this.request(`/brand-templates/${templateId}`);
  }

  async getBrandTemplateDataset(templateId: string) {
    return this.request(`/brand-templates/${templateId}/dataset`);
  }

  // ─── EXPORTS ──────────────────────────────────────────────────
  
  async exportDesign(params: {
    design_id: string;
    format: {
      type: 'png' | 'jpg' | 'pdf' | 'mp4' | 'gif' | 'pptx';
      quality?: 'regular' | 'high';
      size?: 'a4' | 'letter' | 'custom';
      width?: number;
      height?: number;
      pages?: number[];
      lossless?: boolean;
    };
  }) {
    return this.request('/exports', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getExportJob(jobId: string) {
    return this.request(`/exports/${jobId}`);
  }

  // ─── ASSET UPLOADS ────────────────────────────────────────────
  
  async uploadAsset(params: {
    name: string;
    mime_type: string;
    data_url?: string; // Base64 data URL
    external_url?: string; // URL to fetch from
  }) {
    return this.request('/asset-uploads', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getAssetUploadJob(jobId: string) {
    return this.request(`/asset-uploads/${jobId}`);
  }

  // ─── FOLDERS ──────────────────────────────────────────────────
  
  async createFolder(params: { name: string; parent_folder_id?: string }) {
    return this.request('/folders', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async listFolderItems(folderId: string) {
    return this.request(`/folders/${folderId}/items`);
  }

  async moveDesignToFolder(designId: string, folderId: string) {
    return this.request(`/folders/${folderId}/items`, {
      method: 'POST',
      body: JSON.stringify({ item_id: designId, item_type: 'design' }),
    });
  }

  // ─── COMMENTS ─────────────────────────────────────────────────
  
  async addComment(designId: string, params: { message: string }) {
    return this.request(`/designs/${designId}/comments`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // ─── POLLING HELPER ───────────────────────────────────────────
  
  async pollJob(
    jobGetter: (jobId: string) => Promise<any>,
    jobId: string,
    options: { maxAttempts?: number; intervalMs?: number } = {}
  ): Promise<any> {
    const { maxAttempts = 30, intervalMs = 2000 } = options;
    
    for (let i = 0; i < maxAttempts; i++) {
      const job = await jobGetter(jobId);
      
      if (job.status === 'completed' || job.status === 'success') {
        return job;
      }
      
      if (job.status === 'failed' || job.status === 'error') {
        throw new Error(`Canva job failed: ${JSON.stringify(job)}`);
      }
      
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
    
    throw new Error('Canva job timed out');
  }
}

// ─── CANVA OAUTH HELPERS ──────────────────────────────────────────

export function getCanvaAuthUrl(state: string) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.CANVA_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/canva/auth/callback`,
    state,
    scope: 'design:content:read design:content:write design:meta:read asset:read asset:write brandtemplate:content:read brandtemplate:meta:read folder:read folder:write comment:write',
  });

  return `https://www.canva.com/api/oauth/authorize?${params.toString()}`;
}

export async function exchangeCanvaCode(code: string): Promise<{
  access_token: string;
  refresh_token: string;
  expires_in: number;
}> {
  const response = await fetch('https://api.canva.com/rest/v1/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/canva/auth/callback`,
      client_id: process.env.CANVA_CLIENT_ID!,
      client_secret: process.env.CANVA_CLIENT_SECRET!,
    }),
  });

  return response.json();
}
