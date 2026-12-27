import type { ApiErrorInfo, AudioFileItem, SlideFileItem, VivaQAItem } from '../types/note';
import { filterThoughtParts, stripMarkdownFences } from './noteProcessor';

const GEMINI_API_ROOT = 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_UPLOAD_ROOT = 'https://generativelanguage.googleapis.com/upload/v1beta';

function googleHeaders(apiKey: string): Record<string, string> {
  return { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey.trim() };
}

async function readGoogleError(response: Response): Promise<string> {
  const raw = await response.text();
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    return parsed.error?.message || raw || `Google API returned HTTP ${response.status}`;
  } catch {
    return raw || `Google API returned HTTP ${response.status}`;
  }
}

function normalizeSchemaTypes(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizeSchemaTypes);
  if (!value || typeof value !== 'object') return value;
  const result: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    result[key] = key === 'type' && typeof child === 'string' ? child.toUpperCase() : normalizeSchemaTypes(child);
  }
  return result;
}

export interface BackendConfig {
  hasServerKey: boolean;
  serverSupportsFilesApi: boolean;
  maxUploadMb: number;
}

export interface RemoteModelInfo {
  id: string;
  displayName: string;
  description?: string;
}

export interface PreparedPart {
  kind: 'text' | 'file_uri' | 'inline_base64';
  text?: string;
  mimeType?: string;
  data?: string;
  fileUri?: string;
  label?: string;
}

export async function fetchBackendConfig(): Promise<BackendConfig> {
  // Netlify can host this as a static site: Gemini requests use the user's BYOK key
  // directly from this browser, so no Express backend or /api proxy is required.
  return { hasServerKey: false, serverSupportsFilesApi: true, maxUploadMb: 100 };
}

export async function testAndLoadModels(apiKey: string, preferredModel: string): Promise<{
  models: RemoteModelInfo[];
  keySource: 'byok' | 'server';
  verifiedModel: string;
}> {
  if (!apiKey.trim()) throw new Error('Enter your Gemini API key first.');
  const listResponse = await fetch(`${GEMINI_API_ROOT}/models?pageSize=100`, {
    headers: { 'x-goog-api-key': apiKey.trim() },
  });
  if (!listResponse.ok) {
    const detail = await readGoogleError(listResponse);
    const err = new Error(`Gemini could not list models (HTTP ${listResponse.status}): ${detail}`) as Error & ApiErrorInfo;
    err.status = listResponse.status;
    err.isQuota = listResponse.status === 429;
    throw err;
  }
  const listPayload = await listResponse.json() as { models?: Array<{
    name?: string; displayName?: string; description?: string; supportedGenerationMethods?: string[];
  }> };
  const models = (listPayload.models || [])
    .filter((model) => model.supportedGenerationMethods?.includes('generateContent'))
    .map((model) => ({
      id: (model.name || '').replace(/^models\//, ''),
      displayName: model.displayName || (model.name || '').replace(/^models\//, ''),
      description: model.description || '',
    }))
    .filter((model) => model.id && !/embedding|imagen|veo|aqa|bison/i.test(model.id))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!models.length) throw new Error('Google accepted the API key but returned no models with generateContent access. Check the key and project permissions.');

  const candidates = [preferredModel, ...models.map((model) => model.id)]
    .filter((id, index, all) => id && models.some((model) => model.id === id) && all.indexOf(id) === index)
    .slice(0, 5);
  let verifiedModel = '';
  let lastError = 'No available model could be verified.';
  for (const model of candidates) {
    try {
      const response = await fetch(`${GEMINI_API_ROOT}/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: googleHeaders(apiKey),
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with exactly: OK' }] }], generationConfig: { maxOutputTokens: 8 } }),
      });
      if (response.ok) {
        verifiedModel = model;
        break;
      }
      lastError = await readGoogleError(response);
      if ([401, 403, 429].includes(response.status)) {
        const err = new Error(lastError) as Error & ApiErrorInfo;
        err.status = response.status;
        err.isQuota = response.status === 429;
        throw err;
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('Could not connect to Google Gemini from this browser. Check internet access, browser extensions, or network restrictions.');
      }
      if ((error as ApiErrorInfo).status) throw error;
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  if (!verifiedModel) throw new Error(`The API key reached Google, but no listed model passed the generation test. ${lastError}`);
  return { models, keySource: 'byok', verifiedModel };
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

async function uploadFileWithProgress(
  file: File,
  apiKey: string,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal
): Promise<{ fileUri: string; mimeType: string; originalName: string }> {
  if (!apiKey.trim()) throw new Error('Enter your Gemini API key before uploading media.');
  if (signal?.aborted) throw new DOMException('Upload cancelled by user', 'AbortError');

  const mimeType = file.type || inferBrowserMimeType(file.name);
  const startResponse = await fetch(`${GEMINI_UPLOAD_ROOT}/files`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey.trim(),
      'Content-Type': 'application/json',
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(file.size),
      'X-Goog-Upload-Header-Content-Type': mimeType,
    },
    body: JSON.stringify({ file: { display_name: file.name.slice(0, 480) } }),
    signal,
  });
  if (!startResponse.ok) {
    const detail = await startResponse.text();
    throw new Error(`Gemini upload session could not start (HTTP ${startResponse.status}): ${detail.slice(0, 300)}`);
  }
  const uploadUrl = startResponse.headers.get('x-goog-upload-url');
  if (!uploadUrl) {
    throw new Error('Google did not expose the resumable upload URL to this browser. Check browser/network CORS restrictions, then retry.');
  }

  const uploaded = await new Promise<Record<string, any>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl);
    xhr.setRequestHeader('X-Goog-Upload-Command', 'upload, finalize');
    xhr.setRequestHeader('X-Goog-Upload-Offset', '0');
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    const abortHandler = () => {
      xhr.abort();
      reject(new DOMException('Upload cancelled by user', 'AbortError'));
    };
    if (signal) {
      if (signal.aborted) return abortHandler();
      signal.addEventListener('abort', abortHandler, { once: true });
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (signal) signal.removeEventListener('abort', abortHandler);
      let payload: Record<string, any> = {};
      try { payload = JSON.parse(xhr.responseText || '{}') as Record<string, any>; } catch { /* handled below */ }
      if (xhr.status >= 200 && xhr.status < 300 && payload.file?.uri) resolve(payload.file);
      else reject(new Error(payload.error?.message || `Gemini media upload failed (HTTP ${xhr.status}).`));
    };
    xhr.onerror = () => {
      if (signal) signal.removeEventListener('abort', abortHandler);
      reject(new Error('The browser could not reach Google Files API for the media upload. This may be a browser/network CORS restriction.'));
    };
    xhr.send(file);
  });

  let current = uploaded;
  // Gemini may need a short time to process audio/video before it can be referenced.
  for (let attempt = 0; current.state === 'PROCESSING' && attempt < 20 && current.name; attempt += 1) {
    if (signal?.aborted) throw new DOMException('Upload cancelled by user', 'AbortError');
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const statusResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/${current.name}`, {
      headers: { 'x-goog-api-key': apiKey.trim() },
      signal,
    });
    if (!statusResponse.ok) break;
    current = await statusResponse.json() as Record<string, any>;
  }
  if (current.state === 'FAILED') throw new Error(`Gemini could not process ${file.name}.`);
  if (!current.uri) throw new Error(`Gemini upload finished but did not return a usable file URI for ${file.name}.`);
  onProgress(1);
  return { fileUri: current.uri, mimeType: current.mimeType || mimeType, originalName: file.name };
}

function inferBrowserMimeType(name: string): string {
  const extension = name.toLowerCase().split('.').pop() || '';
  const known: Record<string, string> = {
    mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg',
    opus: 'audio/opus', aac: 'audio/aac', flac: 'audio/flac', mp4: 'video/mp4',
    webm: 'video/webm', pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg',
    jpeg: 'image/jpeg', webp: 'image/webp',
  };
  return known[extension] || 'application/octet-stream';
}

export async function prepareMultimodalParts(params: {
  audioFiles: AudioFileItem[];
  slideFiles: SlideFileItem[];
  existingNoteFile: File | null;
  apiKey: string;
  serverSupportsFilesApi: boolean;
  onUploadProgress: (percent: number, label: string) => void;
  signal?: AbortSignal;
}): Promise<PreparedPart[]> {
  const { audioFiles, slideFiles, existingNoteFile, apiKey, serverSupportsFilesApi, onUploadProgress, signal } = params;
  const parts: PreparedPart[] = [];

  const allFiles: Array<{ file: File; mimeType: string; label: string }> = [
    ...audioFiles.map((a) => ({ file: a.file, mimeType: a.mimeType, label: `Audio: ${a.name}` })),
    ...slideFiles.map((s) => ({ file: s.file, mimeType: s.mimeType, label: `Slide/Board: ${s.name}` })),
  ];
  if (existingNoteFile) {
    allFiles.push({
      file: existingNoteFile,
      mimeType: existingNoteFile.type || (existingNoteFile.name.endsWith('.pdf') ? 'application/pdf' : 'text/plain'),
      label: `Existing Note: ${existingNoteFile.name}`,
    });
  }

  if (allFiles.length === 0) {
    onUploadProgress(100, 'Preparing prompt...');
    return parts;
  }

  const totalBytes = allFiles.reduce((sum, item) => sum + item.file.size, 0) || 1;
  let uploadedBytesBefore = 0;

  for (let i = 0; i < allFiles.length; i += 1) {
    const item = allFiles[i];
    if (signal?.aborted) {
      throw new DOMException('Cancelled by user', 'AbortError');
    }

    const isTextLike =
      item.mimeType.startsWith('text/') ||
      /\.(html|htm|txt|md)$/i.test(item.file.name);

    if (isTextLike) {
      const text = await item.file.text();
      parts.push({
        kind: 'text',
        text: `--- ${item.label} ---\n${text}`,
      });
      uploadedBytesBefore += item.file.size;
      onUploadProgress(Math.round((uploadedBytesBefore / totalBytes) * 100), `Loaded ${item.file.name}`);
      continue;
    }

    const useFilesApi = serverSupportsFilesApi && item.file.size > 4 * 1024 * 1024;
    if (useFilesApi) {
      onUploadProgress(
        Math.round((uploadedBytesBefore / totalBytes) * 100),
        `Uploading ${item.file.name} (${i + 1}/${allFiles.length})...`
      );
      const uploaded = await uploadFileWithProgress(
        item.file,
        apiKey,
        (fraction) => {
          const current = uploadedBytesBefore + item.file.size * fraction;
          onUploadProgress(
            Math.min(99, Math.round((current / totalBytes) * 100)),
            `Uploading ${item.file.name} (${Math.round(fraction * 100)}%)...`
          );
        },
        signal
      );
      parts.push({
        kind: 'file_uri',
        fileUri: uploaded.fileUri,
        mimeType: uploaded.mimeType,
        label: item.label,
      });
      uploadedBytesBefore += item.file.size;
    } else {
      onUploadProgress(
        Math.round((uploadedBytesBefore / totalBytes) * 100),
        `Encoding ${item.file.name}...`
      );
      const base64 = await readFileAsBase64(item.file);
      parts.push({
        kind: 'inline_base64',
        mimeType: item.mimeType || 'application/octet-stream',
        data: base64,
        label: item.label,
      });
      uploadedBytesBefore += item.file.size;
      onUploadProgress(Math.min(99, Math.round((uploadedBytesBefore / totalBytes) * 100)), `Ready ${item.file.name}`);
    }
  }

  onUploadProgress(100, 'Pensieve AI is writing your note...');
  return parts;
}

async function callGeminiGenerateContent(params: {
  apiKey: string;
  model: string;
  parts: PreparedPart[];
  systemInstruction: string;
  responseSchema?: Record<string, unknown>;
  signal?: AbortSignal;
}): Promise<{ text: string; finishReason?: string }> {
  const contentParts: Array<Record<string, unknown>> = [];
  for (const part of params.parts) {
    if (part.kind === 'text' && typeof part.text === 'string') contentParts.push({ text: part.text });
    else if (part.kind === 'file_uri' && part.fileUri) contentParts.push({ fileData: { fileUri: part.fileUri, mimeType: part.mimeType || 'application/octet-stream' } });
    else if (part.kind === 'inline_base64' && part.data) contentParts.push({ inlineData: { mimeType: part.mimeType || 'application/octet-stream', data: part.data } });
  }
  const generationConfig: Record<string, unknown> = { maxOutputTokens: 65536, temperature: 0.2 };
  if (params.responseSchema) {
    generationConfig.responseMimeType = 'application/json';
    generationConfig.responseSchema = normalizeSchemaTypes(params.responseSchema);
  }
  const response = await fetch(`${GEMINI_API_ROOT}/models/${encodeURIComponent(params.model)}:generateContent`, {
    method: 'POST',
    headers: googleHeaders(params.apiKey),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: params.systemInstruction }] },
      contents: [{ role: 'user', parts: contentParts }],
      generationConfig,
    }),
    signal: params.signal,
  });
  if (!response.ok) {
    const err = new Error(await readGoogleError(response)) as Error & ApiErrorInfo;
    err.status = response.status;
    err.isQuota = response.status === 429;
    err.modelAttempted = params.model;
    throw err;
  }
  const payload = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
    promptFeedback?: { blockReason?: string };
  };
  const candidate = payload.candidates?.[0];
  const text = (candidate?.content?.parts || []).map((part) => part.text || '').join('');
  if (!text.trim()) throw new Error(`Gemini returned no usable text (${payload.promptFeedback?.blockReason || candidate?.finishReason || 'empty response'}).`);
  return { text, finishReason: candidate?.finishReason };
}

export async function generateWardNoteHtml(params: {
  apiKey: string;
  model: string;
  prompt: string;
  parts: PreparedPart[];
  continuation?: boolean;
  existingHtml?: string;
  signal?: AbortSignal;
}): Promise<{ html: string; truncated: boolean; modelUsed: string }> {
  const parts = [...params.parts];
  if (params.prompt.trim()) parts.push({ kind: 'text', text: params.prompt });
  if (params.continuation && params.existingHtml) {
    parts.push({
      kind: 'text',
      text: `Continue the HTML note seamlessly from the exact end below. Do NOT repeat previous sections, do NOT restart <!DOCTYPE html>. Pick up cleanly right after the last characters, finish all remaining content and close </body></html>.\n\nEND OF PREVIOUS OUTPUT:\n${params.existingHtml.slice(-2500)}`,
    });
  }
  const result = await callGeminiGenerateContent({
    apiKey: params.apiKey,
    model: params.model,
    parts,
    systemInstruction: 'You are an expert academic and medical ward note compiler. Output ONLY valid, self-contained HTML5 starting with <!DOCTYPE html> and ending with </html>. Never include markdown fences or extra commentary.',
    signal: params.signal,
  });
  const cleaned = stripMarkdownFences(result.text);
  return {
    html: cleaned,
    truncated: result.finishReason === 'MAX_TOKENS' || !/<\/html\s*>/i.test(cleaned),
    modelUsed: params.model,
  };
}

export async function generateVivaQuestions(params: {
  apiKey: string;
  model: string;
  noteText: string;
  topic: string;
  signal?: AbortSignal;
}): Promise<{ items: VivaQAItem[]; modelUsed: string }> {
  const schema = {
    type: 'array',
    items: {
      type: 'object',
      properties: {
        question: { type: 'string', description: 'Sharp, examiner-style Viva or oral exam question.' },
        answer: { type: 'string', description: 'Concise, high-yield model answer with key facts or numbers.' },
        yieldTag: { type: 'string', description: 'Short 2-word tag like Must Know, Clinical Trap, or Rapid Fact.' },
      },
      required: ['question', 'answer', 'yieldTag'],
    },
  };
  const result = await callGeminiGenerateContent({
    apiKey: params.apiKey,
    model: params.model,
    parts: [{ kind: 'text', text: `Based strictly on the academic/clinical note below (Topic: ${params.topic || 'Ward Note'}), generate exactly 5 high-yield Viva / oral exam questions and crisp, examiner-ready answers.\n\nNOTE TEXT:\n${params.noteText.trim().slice(0, 45000)}` }],
    systemInstruction: 'You are a senior medical/academic oral examiner. Return strictly a JSON array of 5 objects with keys: question, answer, yieldTag.',
    responseSchema: schema,
    signal: params.signal,
  });
  let parsed: unknown;
  try { parsed = JSON.parse(result.text.trim()); }
  catch { throw new Error('Gemini returned malformed JSON for Viva questions. Please retry or choose another model.'); }
  return {
    items: Array.isArray(parsed) ? (parsed as VivaQAItem[]).slice(0, 5) : [],
    modelUsed: params.model,
  };
}

export function extractSafeCandidateText(candidateParts: Array<{ thought?: boolean; text?: string }> | undefined): string {
  return filterThoughtParts(candidateParts)
    .map((p) => p.text || '')
    .join('');
}
