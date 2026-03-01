import { describe, it, expect } from 'vitest';
import { convertExecArgv } from '../src/utils/child-args';

describe('convertExecArgv', () => {
  it('should filter out --inspect-publish-uid flags for worker threads', async () => {
    const execArgv = ['--inspect-publish-uid=stderr,http', '--another-flag'];
    const result = await convertExecArgv(execArgv, true);
    // Should be empty as only --inspect and --inspect-brk are allowed in worker threads.
    expect(result).to.deep.equal([]);
  });

  it('should filter out unsupported flags like --stack-trace-limit for worker threads', async () => {
    const execArgv = ['--stack-trace-limit=10', '--another-flag'];
    const result = await convertExecArgv(execArgv, true);
    // Should be empty
    expect(result).to.deep.equal([]);
  });

  it('should not filter out any flags for child processes', async () => {
    const execArgv = [
      '--inspect-publish-uid=stderr,http',
      '--stack-trace-limit=10',
      '--another-flag',
    ];
    const result = await convertExecArgv(execArgv, false);
    // Should return the same input for child processes.
    expect(result).to.deep.equal(execArgv);
  });

  it.each([true, false])(
    'should replace port for an --inspect flag (useWorkerThreads=%s)',
    async useWorkerThreads => {
      const execArgv = ['--inspect=9229'];
      const result = await convertExecArgv(execArgv, useWorkerThreads);
      expect(result.length).to.equal(1);
      expect(result[0]).to.not.equal('--inspect=9229');
      expect(result[0]).to.match(/^--inspect=\d+$/);
    },
  );

  it.each([true, false])(
    'should replace port for an --inspect-brk flag (useWorkerThreads=%s)',
    async useWorkerThreads => {
      const execArgv = ['--inspect-brk=9229'];
      const result = await convertExecArgv(execArgv, useWorkerThreads);
      expect(result.length).to.equal(1);
      expect(result[0]).to.not.equal('--inspect-brk=9229');
      expect(result[0]).to.match(/^--inspect-brk=\d+$/);
    },
  );
});
