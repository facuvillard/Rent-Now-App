import futbol from 'assets/sports/futbol.svg';
import basquet from 'assets/sports/basquet.svg';
import handball from 'assets/sports/handball.svg';
import tenis from 'assets/sports/tenis.svg';
import paddle from 'assets/sports/paddle.svg';
import hockey from 'assets/sports/hockey.svg';
import voley from 'assets/sports/voley.svg';
import juegos from 'assets/sports/juegos.svg';
import quincho from 'assets/sports/quincho.svg';
import asador from 'assets/sports/asador.svg';
import generico from 'assets/sports/generico.svg';

/** Palabra que identifica al deporte dentro del nombre cargado, sin tildes. */
const IMAGES: Record<string, string> = { futbol, basquet, handball, tenis, paddle, padel: paddle, hockey, voley, juegos, quincho, asador };
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const sportImage = (type = '') => Object.entries(IMAGES).find(([word]) => plain(type).includes(word))?.[1] ?? generico;

const SPELLING: Record<string, string> = { Futbol: 'Fútbol', Basquet: 'Básquet', Voley: 'Vóley', Paddle: 'Pádel' };
/** "Cancha Futbol" se guarda así, pero se muestra "Fútbol". */
export const sportName = (type: string) => {
  const name = type.replace(/^Cancha /, '');
  return SPELLING[name] ?? name;
};
