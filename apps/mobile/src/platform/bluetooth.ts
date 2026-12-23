/** iOS asks for nothing: the sound goes to a headset by itself. Only `./permissions` uses these. */
export async function bluetoothState(): Promise<"granted" | "ask" | "denied"> {
  return "granted";
}

export async function requestBluetooth(): Promise<"granted" | "ask" | "denied"> {
  return "granted";
}

export async function headsetConnected(): Promise<boolean> {
  return false;
}
