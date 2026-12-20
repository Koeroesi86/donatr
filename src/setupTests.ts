import '@testing-library/jest-dom';
import {URLPattern} from 'node:url';
import {TextDecoder, TextEncoder} from 'node:util';

// jsdom does not provide these, but react-router and the server router need them
Object.assign(globalThis, { TextEncoder, TextDecoder, URLPattern });
