import { useEffect, useState } from "react";
import { DocumentsTable } from "./components/DocumentsTable";
import { HealthIndicator } from "./components/HealthIndicator";
import { UploadForm } from "./components/UploadForm";
import { PROCESSED_BY_STORAGE_KEY } from "./constants/appConstants";

export default function App() {
  const [processedBy, setProcessedBy] = useState(() => localStorage.getItem(PROCESSED_BY_STORAGE_KEY) ?? "");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    localStorage.setItem(PROCESSED_BY_STORAGE_KEY, processedBy);
  }, [processedBy]);

  return (
    <>
      <header className="topbar">
        <h1>
          ClinicWorks <span>Document Processing</span>
        </h1>
        <HealthIndicator />
      </header>
      <main>
        <UploadForm
          processedBy={processedBy}
          onProcessedByChange={setProcessedBy}
          onUploaded={() => setReloadKey((k) => k + 1)}
        />
        <DocumentsTable processedBy={processedBy} reloadKey={reloadKey} />
      </main>
    </>
  );
}
