import './style.css';
import { Renderer } from './engine/Renderer';

const renderer = new Renderer('game');

function frame() {
  renderer.clear();
  renderer.present();
  requestAnimationFrame(frame);
}

frame();
