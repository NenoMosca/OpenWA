import { createConnection } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { startWindowsServiceControlPipe } from './main';

describe('Windows service shutdown control pipe', () => {
  let directory: string;
  let pipePath: string;
  let server: ReturnType<typeof startWindowsServiceControlPipe>;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'openwa-service-control-'));
    pipePath = path.join(directory, 'control.sock');
  });

  afterEach(async () => {
    if (server?.listening) await new Promise<void>(resolve => server!.close(() => resolve()));
    await rm(directory, { recursive: true, force: true });
  });

  async function request(line: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const socket = createConnection(pipePath);
      let response = '';
      socket.setEncoding('utf8');
      socket.on('data', chunk => {
        response += chunk.toString();
      });
      socket.on('error', reject);
      socket.on('end', () => resolve(response));
      socket.on('connect', () => socket.end(line));
    });
  }

  it('does not enable the pipe unless both private settings are provided', () => {
    expect(startWindowsServiceControlPipe(jest.fn(), undefined, 'secret')).toBeUndefined();
    expect(startWindowsServiceControlPipe(jest.fn(), pipePath, undefined)).toBeUndefined();
  });

  it('rejects an unauthenticated request and accepts only the shutdown command', async () => {
    const shutdown = jest.fn();
    server = startWindowsServiceControlPipe(shutdown, pipePath, 'random-secret-value');
    await new Promise<void>(resolve => server!.once('listening', resolve));

    await expect(request('wrong-secret|shutdown\n')).resolves.toBe('NO\n');
    expect(shutdown).not.toHaveBeenCalled();
    await expect(request('random-secret-value|restart\n')).resolves.toBe('NO\n');
    expect(shutdown).not.toHaveBeenCalled();
    await expect(request('random-secret-value|shutdown\n')).resolves.toBe('OK\n');
    await new Promise(resolve => setImmediate(resolve));
    expect(shutdown).toHaveBeenCalledTimes(1);
  });
});
