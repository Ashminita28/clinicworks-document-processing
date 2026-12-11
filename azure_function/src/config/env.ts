const required = ["STORAGE_CONNECTION_STRING"];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing setting: ${key}`);
  }
}

export const config = {
  storage: {
    connectionString: process.env.STORAGE_CONNECTION_STRING as string,
    container: process.env.BLOB_CONTAINER || "documents",
  },
};