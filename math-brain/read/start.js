import {start} from './reader.js';
import {getEngine} from './engine.js';

start(getEngine).catch(()=>{
  document.querySelector('#load').textContent='The catalogue did not open. Reload or use the library to get the original PDF.';
});
