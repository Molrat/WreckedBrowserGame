// Posts a tick about 60 times a second while started (see BackgroundSafeClock). Browsers barely throttle timers in a dedicated worker,
// and its messages still reach a hidden tab, so a host keeps simulating when its tab is in the background.
const TICK_MS = 1000 / 60;
let timer: ReturnType<typeof setInterval> | undefined;

self.addEventListener('message', (event: MessageEvent<'start' | 'stop'>) => {
  clearInterval(timer);
  timer = event.data === 'start' ? setInterval(() => self.postMessage('tick'), TICK_MS) : undefined;
});
