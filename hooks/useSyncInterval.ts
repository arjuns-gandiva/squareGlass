import { useEffect, useRef } from "react";
import { BackupOption } from "../components/sync/BackupIntervalSelector";

function getIntervalMs(opt: BackupOption) {
  if (opt.type === "minutes") return opt.amount * 60 * 1000;
  if (opt.type === "hours") return opt.amount * 60 * 60 * 1000;
  if (opt.type === "days") return opt.amount * 24 * 60 * 60 * 1000;
  return 60 * 60 * 1000;
}

export function useSyncInterval({
  user,
  option,
  syncEnabled,
  onSync,
}: {
  user: any;
  option: BackupOption;
  syncEnabled: boolean;
  onSync: () => void;
}) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      console.log("Sync interval cleared.");
    }
    if (!user || !syncEnabled) {
      if (!syncEnabled) {
        console.log("Sync is disabled.");
      }
      return;
    }

    const ms = getIntervalMs(option);
    console.log("Setting sync interval to:", ms, "ms. Option:", option);

    intervalRef.current = setInterval(() => {
      onSync();
      console.log("Foreground interval sync triggered! Interval:", ms, "Option:", option);
    }, ms);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        console.log("Sync interval cleared (cleanup).");
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, option, syncEnabled, onSync]);
}