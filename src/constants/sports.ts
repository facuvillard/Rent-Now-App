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

const IMAGES: Record<string, string> = {
  'Cancha Futbol': futbol,
  'Cancha Basquet': basquet,
  'Cancha Handball': handball,
  'Cancha Tenis': tenis,
  'Cancha Paddle': paddle,
  'Cancha Hockey': hockey,
  'Cancha Voley': voley,
  'Sala de Juegos': juegos,
  'Quincho': quincho,
  'Asador': asador,
};

export const SPORTS = Object.keys(IMAGES);
export const sportImage = (type: string) => IMAGES[type] ?? generico;
export const FALLBACK_PHOTO = generico;
