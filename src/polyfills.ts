import { Buffer } from 'buffer';

if (typeof window !== 'undefined') {
  const win = window as any;
  win.global = win.global || window;
  win.Buffer = win.Buffer || Buffer;
  win.process = win.process || { env: {}, version: '', browser: true };
}
