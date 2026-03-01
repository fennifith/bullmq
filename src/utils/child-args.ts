import { AddressInfo, createServer } from 'net';

const getFreePort = async () => {
  return new Promise(resolve => {
    const server = createServer();
    server.listen(0, () => {
      const { port } = server.address() as AddressInfo;
      server.close(() => resolve(port));
    });
  });
};

export const convertExecArgv = async (
  execArgv: string[],
  useWorkerThreads: boolean,
): Promise<string[]> => {
  const standard: string[] = [];
  const convertedArgs: string[] = [];

  for (const arg of execArgv) {
    const argName = arg.split('=')[0];
    if (argName === '--inspect' || argName === '--inspect-brk') {
      const port = await getFreePort();
      convertedArgs.push(`${argName}=${port}`);
    } else {
      standard.push(arg);
    }
  }

  if (useWorkerThreads) {
    return convertedArgs;
  } else {
    return standard.concat(convertedArgs);
  }
};
