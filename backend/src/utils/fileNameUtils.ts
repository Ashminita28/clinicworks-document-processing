export const toBlobName = (originalName: string): string => {
  const safeName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  return `${Date.now()}-${safeName}`;
};

export const toHeaderName = (originalName: string): string => originalName.replace(/["\\\r\n]/g, "_");
