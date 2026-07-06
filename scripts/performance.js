const autocannon = require('autocannon');
const app = require('../src/app');

const server = app.listen(0, () => {
  const port = server.address().port;

  const instance = autocannon(
    {
      url: `http://127.0.0.1:${port}`,
      connections: 10,
      duration: 5,
      requests: [{ method: 'GET', path: '/health' }]
    },
    (err, result) => {
      if (err) {
        console.error(err);
        process.exitCode = 1;
      } else {
        console.log(autocannon.printResult(result));
      }
      server.close();
    }
  );

  autocannon.track(instance);
});
