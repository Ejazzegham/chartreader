// No phone splash on the web: the app draws its own animated splash.
const ok = () => Promise.resolve(true);
module.exports = { preventAutoHideAsync: ok, hideAsync: ok, setOptions: () => {} };
