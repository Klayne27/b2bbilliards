import Alert from '../../components/ui/Alert.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import SettingsForm from '../../components/admin/SettingsForm.jsx';
import { useConfig } from '../../hooks/useConfig.js';

export default function Settings() {
  const { data: config, isPending, isError } = useConfig();

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <p className="label text-muted">How the hall runs</p>
        <h1 className="display mt-2 text-[clamp(2rem,6vw,3.5rem)]">
          Settings<span className="text-accent">.</span>
        </h1>
      </div>

      {isError && <Alert>We could not load the settings. Refresh the page.</Alert>}
      {isPending && <Skeleton className="h-96 w-full" />}
      {/* The form copies the settings once when it appears, so it is shown only when they have loaded. */}
      {config && <SettingsForm config={config} />}
    </div>
  );
}
