/**
 * WebCrypto for Hermes, which has none: the secret talks' cryptography (ts-mls and its HPKE) asks
 * for `globalThis.crypto`, and OpenSSL answers (react-native-quick-crypto). Imported first, and
 * only, by `runtime.ts`, so an app that opens no secret talk never sets it up. The library's
 * `install()` would replace `Buffer` too, which nothing here needs.
 */
import QuickCrypto from "react-native-quick-crypto";

globalThis.crypto = QuickCrypto as unknown as Crypto;
