import { apkInstaller } from "#/platform/apk-install";
import { apkOf, backToFront, startUpdate, useSelfUpdate } from "../self-update";

/** The disk: each downloaded file's bytes, as a length, by its URI. */
const mockDisk = new Map<string, number>();
/** What the next download writes: its size, or a failure. */
let mockDownload: { size: number } | "fails" = { size: 10 };

jest.mock("expo-file-system", () => {
  class Directory {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((part) => (typeof part === "string" ? part : part.uri)).join("/");
    }
    get exists() {
      return [...mockDisk.keys()].some((uri) => uri.startsWith(`${this.uri}/`));
    }
    create() {}
    delete() {
      for (const uri of [...mockDisk.keys()])
        if (uri.startsWith(`${this.uri}/`)) mockDisk.delete(uri);
    }
  }
  class File extends Directory {
    override get exists() {
      return mockDisk.has(this.uri);
    }
    get size() {
      return mockDisk.get(this.uri) ?? 0;
    }
    override delete() {
      mockDisk.delete(this.uri);
    }
    static createDownloadTask(_url: string, file: File) {
      return {
        downloadAsync: async () => {
          if (mockDownload === "fails") throw new Error("offline");
          mockDisk.set(file.uri, mockDownload.size);
          return file;
        },
        release() {},
      };
    }
  }
  return { Directory, File, Paths: { cache: "file:///cache" } };
});

let mockNetwork = "WIFI";
jest.mock("expo-network", () => ({
  NetworkStateType: { CELLULAR: "CELLULAR", WIFI: "WIFI" },
  getNetworkStateAsync: async () => ({ type: mockNetwork }),
}));

jest.mock("#/platform/apk-install", () => ({
  apkInstaller: {
    installer: jest.fn(() => "com.google.android.packageinstaller"),
    canInstall: jest.fn(() => true),
    openInstallSettings: jest.fn(),
    sha256: jest.fn(async () => "a".repeat(64)),
    sameSigner: jest.fn(async () => true),
    install: jest.fn(),
  },
}));

const installer = jest.mocked(apkInstaller!);

const release = (apk: Partial<{ url: string; sha256: string; size: number }> = {}) => ({
  version: "0.4.0",
  url: "https://github.com/fa0311/better-tokuly/releases/tag/v0.4.0",
  apk: {
    url: "https://github.com/fa0311/better-tokuly/releases/download/v0.4.0/tokuly-0.4.0-android.apk",
    sha256: "a".repeat(64),
    size: 10,
    ...apk,
  },
});

beforeEach(() => {
  jest.clearAllMocks();
  mockDisk.clear();
  mockDownload = { size: 10 };
  mockNetwork = "WIFI";
  useSelfUpdate.setState({ step: { kind: "idle" }, pending: null });
});

it("installs an APK whose size, checksum and signer match", async () => {
  await startUpdate(release());
  expect(installer.install).toHaveBeenCalledWith("file:///cache/updates/tokuly-0.4.0.apk");
  expect(useSelfUpdate.getState().step).toEqual({ kind: "installing" });

  // Back from the installer without being replaced: the file goes, the card offers it again.
  backToFront();
  expect(mockDisk.size).toBe(0);
  expect(useSelfUpdate.getState().step).toEqual({ kind: "idle" });
});

it("refuses a file of another checksum, deletes it and installs nothing", async () => {
  installer.sha256.mockResolvedValueOnce("b".repeat(64));
  await startUpdate(release());
  expect(useSelfUpdate.getState().step).toEqual({ kind: "failed", reason: "checksum" });
  expect(installer.install).not.toHaveBeenCalled();
  expect(installer.sameSigner).not.toHaveBeenCalled();
  expect(mockDisk.size).toBe(0);
});

it("refuses a file of another size before hashing it", async () => {
  mockDownload = { size: 9 };
  await startUpdate(release());
  expect(useSelfUpdate.getState().step).toEqual({ kind: "failed", reason: "checksum" });
  expect(installer.sha256).not.toHaveBeenCalled();
  expect(mockDisk.size).toBe(0);
});

it("says plainly when the APK is signed by another key", async () => {
  installer.sameSigner.mockResolvedValueOnce(false);
  await startUpdate(release());
  expect(useSelfUpdate.getState().step).toEqual({ kind: "failed", reason: "signer" });
  expect(installer.install).not.toHaveBeenCalled();
  expect(mockDisk.size).toBe(0);
});

it("asks to allow installs from Tokuly first, then installs on coming back", async () => {
  installer.canInstall.mockReturnValue(false);
  await startUpdate(release());
  expect(useSelfUpdate.getState().step).toEqual({ kind: "allow" });
  expect(installer.install).not.toHaveBeenCalled();

  installer.canInstall.mockReturnValue(true);
  backToFront();
  expect(installer.install).toHaveBeenCalled();
});

it("never downloads from anywhere but the official releases", () => {
  expect(apkOf(release({ url: "https://example.com/tokuly.apk" }))).toBeNull();
  expect(apkOf(release({ sha256: "not-a-checksum" }))).toBeNull();
  expect(apkOf(release())).not.toBeNull();
});

it("asks before a large download on mobile data", async () => {
  mockNetwork = "CELLULAR";
  const big = 300 * 1024 * 1024;
  mockDownload = { size: big };
  await startUpdate(release({ size: big }));
  expect(useSelfUpdate.getState().step).toEqual({ kind: "cellular", size: big });
  expect(mockDisk.size).toBe(0);

  await startUpdate(release({ size: big }), true);
  expect(installer.install).toHaveBeenCalled();
});
