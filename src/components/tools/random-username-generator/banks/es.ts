import { words, type WordBank } from '../types';

/** 西班牙语：名词用阳性，配阳性或不变形容词；ñ 写成 n 时避开会变义的词 */
export const ES_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Lobo, Cuervo, Trueno, Halcon, Cometa, Puma, Eclipse, Tigre, Jaguar, Rayo, Volcan, Lince, Condor, Viento'),
      a: words('Nocturno, Solar, Errante, Boreal, Salvaje, Polar, Astral, Urbano, Audaz, Veloz, Lunar, Fugaz'),
      m: words('Acero, Humo, Cristal, Plata, Fuego, Hielo, Neon, Medianoche, Niebla'),
      p: words('Soy, Modo, Planeta, Proyecto, Agente, Club'),
      o: words('Sin Rumbo Fijo, Luna De Neon, Ruta Sin Mapa, Eco Lejano, Cero Drama, Norte Magnetico, Fuera De Orbita'),
      i: words('Solar, Errante, Boreal, Astral, Audaz, Veloz, Lunar, Fugaz, Sin Mapa, En Marte, En Orbita'),
    },
    patterns: ['{n} {a}', '{n} De {m}', '{p} {n}', '{o}'],
    keywordPatterns: ['{k} {i}', '{k} De {m}', '{p} {k}', '{k} Y {n}'],
  },
  cute: {
    slots: {
      n: words('Osito, Gatito, Patito, Panda, Koala, Pollito, Erizo, Pinguino, Corderito, Cachorro'),
      a: words('Feliz, Dulce, Dormilon, Mimoso, Tierno, Suave, Chiquito, Alegre, Goloso'),
      f: words('Galleta, Miel, Nube, Fresa, Canela, Vainilla, Caramelo, Cereza, Mochi, Bombon, Cacao'),
      o: words('Nube De Azucar, Mil Abrazos, Siesta Con Gatos, Patitas De Miel, Dulce Siesta, Sol Y Galletas'),
    },
    patterns: ['{n} {a}', '{n} De {f}', '{f} Y {f}', 'Hola {f}', '{o}'],
    keywordPatterns: ['{k} Y {f}', '{k} De {f}', 'Hola {k}', 'Dulce {k}', '{k} Feliz', '{f} {k}'],
  },
  funny: {
    slots: {
      t: words('Rey, Capitan, Ninja, Mago, Doctor, Conde, Agente, Pirata, Profesor, Baron'),
      f: words('Croqueta, Nacho, Gazpacho, Queso, Tostada, Aguacate, Brocoli, Tomate, Galleta, Lenteja, Macarron'),
      n: words('Buho, Pinguino, Mapache, Pulpo, Avestruz, Canguro, Oso, Flamenco, Camello'),
      a: words('Confundido, Despistado, Dramatico, Dormido, Elegante, Sospechoso, Perdido'),
      o: words(
        'Modo Siesta, Cinco Minutos Mas, Se Me Olvido, Yo No Fui, Gato Con Wifi, Siesta Olimpica, Sin Bateria, Pregunta Al Gato, Nombre Pendiente, Ahora Vuelvo, Otra Vez Lunes'
      ),
      x: words('Sin Bateria, Tiene Sueno, Ya Viene, En Pijama, Con Hambre, No Fue, Se Durmio'),
    },
    patterns: ['{t} {f}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', '{k} Y El {n}', 'No Soy {k}', '{k} Con {f}'],
  },
  gaming: {
    slots: {
      n: words('Dragon, Mago, Titan, Guerrero, Caballero, Fenix, Golem, Samurai, Ninja, Heroe, Arquero, Kraken'),
      a: words('Pixel, Turbo, Legendario, Arcade, Virtual, Digital, Supremo, Epico, Retro'),
      r: words('Rey, Jefe, Genio, Mago'),
      g: words('Lag, Mando, Pixel, Nivel, Botin, Combo, Mapa'),
      o: words('Una Partida Mas, Nivel Secreto, Pulsa Start, Jefe Final, Vida Extra, Culpa Del Lag, Mision Siesta'),
      x: words('Sube Nivel, Juega, Arcade, Virtual, Digital, Pixel, Turbo, En Partida'),
    },
    patterns: ['{n} {a}', '{r} Del {g}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Jefe {k}', '{k} Del {g}', '{k} {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Cartas, Lluvia, Luna, Flores, Noches, Brisa, Tardes, Versos, Petalos, Cielo'),
      m: words('Abril, Papel, Seda, Lavanda, Invierno, Octubre, Sal, Marfil, Otono, Lino'),
      o: words('Casi Otono, Alma De Papel, Entre Versos, Azul Suave, Cafe Y Lluvia, Donde Nace El Mar, Luz De Domingo'),
    },
    patterns: ['{n} De {m}', '{n} Y {n}', '{o}'],
    keywordPatterns: ['{k} Y {n}', '{k} De {m}', 'Cartas A {k}', '{k} En {m}', 'Versos De {k}'],
  },
  professional: {
    slots: {
      v: words('Escribe, Disena, Programa, Crea, Edita, Dibuja, Traduce'),
      h: words('Digital, Online, Web, Lab, Studio, Proyectos'),
      p: words('Hola, Soy, Por, Estudio, Equipo, Con'),
      n: words('Norte, Cedro, Faro, Lienzo, Papel, Brujula, Nogal, Prisma'),
      c: words('Tinta, Codigo, Linea, Color, Trazo, Texto, Forma, Trama'),
    },
    patterns: ['Estudio {n}', '{n} {h}', '{c} Y {c}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
