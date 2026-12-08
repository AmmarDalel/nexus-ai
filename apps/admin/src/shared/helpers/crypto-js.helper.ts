/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import CryptoJS from 'crypto-js';
import { env } from '@configs/env';

/* -------------------------------------------------------------------------- */
/*                                Helper Class                                */
/* -------------------------------------------------------------------------- */

type EncryptArgs = {
  data: unknown;
};

type DecryptArgs = {
  ciphertext: string;
};

/**
 * Chiffre la session stockée dans le localStorage.
 * Obfuscation côté client : la vraie protection reste l'access token court et le refresh token httpOnly.
 */
export class CryptoJs {
  private static instance: CryptoJs | null = null;
  private secret = env.cryptoJs.secret;

  constructor() {
    if (CryptoJs.instance) {
      return CryptoJs.instance;
    }
    CryptoJs.instance = this;
  }

  encrypt({ data }: EncryptArgs): string {
    return CryptoJS.AES.encrypt(JSON.stringify(data), this.secret).toString();
  }

  decrypt<T>({ ciphertext }: DecryptArgs): T {
    const bytes = CryptoJS.AES.decrypt(ciphertext, this.secret);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8)) as T;
  }
}
