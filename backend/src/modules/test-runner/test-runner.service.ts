import { Injectable } from '@nestjs/common';
import { spawn } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { request } from 'http';
import { join, resolve } from 'path';

@Injectable()
export class TestRunnerService {
  private readonly port = 9100;
  private readonly url = `http://127.0.0.1:${this.port}`;

  async status() {
    return { running: await this.isRunning(), url: this.url };
  }

  async start() {
    if (await this.isRunning()) return { running: true, started: false, url: this.url };
    const runnerDir = this.runnerDirectory();
    const script = join(runnerDir, 'runner_server.js');
    if (!existsSync(script)) return { running: false, started: false, url: this.url, error: `Missing ${script}` };

    mkdirSync(join(runnerDir, 'reports'), { recursive: true });
    const child = spawn(process.execPath, ['runner_server.js'], {
      cwd: runnerDir,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      env: { ...process.env, PORT: String(this.port) },
    });
    child.unref();
    await this.waitForRunner();
    return { running: await this.isRunning(), started: true, url: this.url };
  }

  private runnerDirectory(): string {
    const candidates = [
      resolve(process.cwd(), '..', 'Formini-Test-Project'),
      resolve(process.cwd(), 'Formini-Test-Project'),
    ];
    return candidates.find((candidate) => existsSync(join(candidate, 'runner_server.js'))) || candidates[0];
  }

  private async waitForRunner(): Promise<void> {
    for (let i = 0; i < 12; i++) {
      if (await this.isRunning()) return;
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 250));
    }
  }

  private isRunning(): Promise<boolean> {
    return new Promise((resolveStatus) => {
      const req = request(`${this.url}/api/health`, { method: 'GET', timeout: 900 }, (res) => {
        res.resume();
        resolveStatus(res.statusCode === 200);
      });
      req.on('timeout', () => {
        req.destroy();
        resolveStatus(false);
      });
      req.on('error', () => resolveStatus(false));
      req.end();
    });
  }
}
