export type LLMConfig = {
	jinja: boolean;
    port: number;
    host: string;
    verbose: boolean;
    contextLen: number;
    numGpuLayers: number;
};
export const DEFAULT_CONFIG: LLMConfig = {
    jinja: true,
    port: 8000,
    host: '0.0.0.0',
    verbose: false,
    contextLen: 18000,
    numGpuLayers: 90
};