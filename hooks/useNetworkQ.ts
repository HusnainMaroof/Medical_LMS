// ============================================================
// hooks/useNetwork.ts
// Real-time online/offline detection
// Uses @react-native-community/netinfo
// ============================================================

import { useEffect, useState } from "react";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";

interface NetworkState {
  isOnline: boolean;
  isConnected: boolean | null;
  connectionType: string | null;
}

// Full network state — use when you need connection type info
export const useNetwork = (): NetworkState => {
  const [state, setState] = useState<NetworkState>({
    isOnline: true, // optimistic default — avoids flash of offline UI on mount
    isConnected: null,
    connectionType: null,
  });

  useEffect(() => {
    // Fetch current state immediately on mount
    NetInfo.fetch().then((netState: NetInfoState) => {
      setState({
        isOnline:
          netState.isConnected === true &&
          netState.isInternetReachable !== false,
        isConnected: netState.isConnected,
        connectionType: netState.type,
      });
    });

    // Subscribe to real-time changes
    const unsubscribe = NetInfo.addEventListener((netState: NetInfoState) => {
      setState({
        isOnline:
          netState.isConnected === true &&
          netState.isInternetReachable !== false,
        isConnected: netState.isConnected,
        connectionType: netState.type,
      });
    });

    return unsubscribe;
  }, []);

  return state;
};

// Simple boolean hook — use this in most components
export const useIsOnline = (): boolean => {
  const { isOnline } = useNetwork();
  return isOnline;
};