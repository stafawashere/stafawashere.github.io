export function option(name, fallback) {
   const index = process.argv.indexOf(`--${name}`);

   return index === -1 ? fallback : process.argv[index + 1];
}
