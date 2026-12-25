import { workspaceLogoKey, workspaceLogoUrl } from './workspace-logo.helper';

const WORKSPACE_ID = '5b1c8f0e-2d4a-4f6b-9c1e-7a3d2b9f0c11';
const FILE_ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

describe('workspace logo helpers', () => {
  it('keeps the logo under the prefix of its workspace, as WebP', () => {
    expect(workspaceLogoKey(WORKSPACE_ID, FILE_ID)).toBe(`${WORKSPACE_ID}/logo/${FILE_ID}.webp`);
  });

  it('resolves the public URL of a logo, or nothing without a logo', () => {
    const publicUrl = (key: string) => `https://cdn.example/${key}`;
    expect(workspaceLogoUrl(workspaceLogoKey(WORKSPACE_ID, FILE_ID), publicUrl)).toBe(
      `https://cdn.example/${WORKSPACE_ID}/logo/${FILE_ID}.webp`,
    );
    expect(workspaceLogoUrl(null, publicUrl)).toBeNull();
  });
});
