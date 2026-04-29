import axios from "axios";
import { decryptSecret } from "../utils/crypto";
import { assertPublicRouterHostInProduction } from "../utils/routerHost";

export type RouterCredentials = {
  host: string;
  port: number;
  username: string;
  encryptedPassword: string;
  useTLS: boolean;
};

export class MikroTikClient {
  private readonly baseUrl: string;
  private readonly auth: { username: string; password: string };

  constructor(router: RouterCredentials) {
    assertPublicRouterHostInProduction(router.host);
    const protocol = router.useTLS ? "https" : "http";
    this.baseUrl = `${protocol}://${router.host}:${router.port}/rest`;
    this.auth = {
      username: router.username,
      password: decryptSecret(router.encryptedPassword)
    };
  }

  async get(path: string) {
    const response = await axios.get(`${this.baseUrl}${path}`, { auth: this.auth, timeout: 15000 });
    return response.data;
  }

  async post(path: string, payload: Record<string, unknown>) {
    const response = await axios.post(`${this.baseUrl}${path}`, payload, {
      auth: this.auth,
      timeout: 15000
    });
    return response.data;
  }

  async patch(path: string, payload: Record<string, unknown>) {
    const response = await axios.patch(`${this.baseUrl}${path}`, payload, {
      auth: this.auth,
      timeout: 15000
    });
    return response.data;
  }

  async delete(path: string) {
    const response = await axios.delete(`${this.baseUrl}${path}`, { auth: this.auth, timeout: 15000 });
    return response.data;
  }
}
