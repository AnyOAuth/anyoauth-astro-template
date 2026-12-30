export function hashApiKey(value: string): Promise<string>;
export function createApiKeyMaterial(): Promise<{ secret: string; prefix: string; hash: string }>;
