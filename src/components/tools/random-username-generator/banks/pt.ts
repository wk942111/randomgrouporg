import { words, type WordBank } from '../types';

/** 葡萄牙语（巴西说法）：名词用阳性，配阳性或不变形容词 */
export const PT_BANK: WordBank = {
  cool: {
    slots: {
      n: words('Lobo, Corvo, Trovao, Falcao, Cometa, Eclipse, Tigre, Raio, Lince, Vulcao, Jaguar, Vento, Puma'),
      a: words('Noturno, Solar, Errante, Boreal, Selvagem, Polar, Astral, Urbano, Veloz, Lunar, Fugaz'),
      m: words('Gelo, Fogo, Cristal, Neon, Prata, Neblina, Cobre, Vidro'),
      p: words('Sou, Modo, Planeta, Projeto, Agente, Clube'),
      o: words('Sem Rumo Certo, Luz De Neon, Rota Sem Mapa, Eco Distante, Zero Drama, Fora De Orbita, Norte Da Noite'),
      i: words('Solar, Errante, Boreal, Astral, Veloz, Lunar, Fugaz, Sem Mapa, Em Marte, Em Orbita'),
    },
    patterns: ['{n} {a}', '{n} De {m}', '{p} {n}', '{o}'],
    keywordPatterns: ['{k} {i}', '{k} De {m}', '{p} {k}', '{k} E {n}'],
  },
  cute: {
    slots: {
      n: words('Ursinho, Gatinho, Coelhinho, Patinho, Panda, Coala, Filhote, Pinguim, Esquilo'),
      a: words('Feliz, Doce, Dengoso, Fofo, Risonho, Manhoso, Sonolento, Alegre'),
      f: words('Mel, Canela, Baunilha, Cereja, Morango, Biscoito, Brigadeiro, Nuvem, Caramelo, Pacoca, Mochi'),
      o: words('Nuvem De Mel, Mil Abracos, Soneca Com Gato, Doce Soneca, Sol E Biscoito, Pao De Mel'),
    },
    patterns: ['{n} {a}', '{n} De {f}', '{f} E {f}', 'Oi {f}', '{o}'],
    keywordPatterns: ['{k} E {f}', '{k} De {f}', 'Oi {k}', 'Doce {k}', '{k} Feliz', '{f} {k}'],
  },
  funny: {
    slots: {
      t: words('Rei, Capitao, Ninja, Mago, Doutor, Conde, Agente, Pirata, Professor, Barao'),
      f: words('Pastel, Farofa, Queijo, Pipoca, Pudim, Tapioca, Batata, Feijao, Brocolis, Torrada'),
      n: words('Pinguim, Tatu, Polvo, Panda, Canguru, Tucano, Avestruz, Camelo'),
      a: words('Confuso, Dramatico, Elegante, Sonolento, Suspeito, Distraido, Perdido'),
      o: words(
        'Modo Soneca, So Mais Cinco, Foi O Gato, Sem Bateria, Pergunta Pro Gato, Segunda De Novo, Nome Em Breve, Ja Volto, Cade Meu Cafe, Esqueci A Senha'
      ),
      x: words('Sem Bateria, Com Sono, Ja Volta, De Pijama, Com Fome, Nao Foi, Cochilou'),
    },
    patterns: ['{t} {f}', '{n} {a}', '{o}'],
    keywordPatterns: ['{k} {x}', '{t} {k}', '{k} E O {n}', 'Nao Sou {k}', '{k} Com {f}'],
  },
  gaming: {
    slots: {
      n: words('Dragao, Mago, Guerreiro, Cavaleiro, Golem, Samurai, Ninja, Heroi, Arqueiro, Kraken, Viking'),
      a: words('Pixel, Turbo, Lendario, Arcade, Virtual, Digital, Supremo, Epico, Retro'),
      r: words('Rei, Chefe, Mestre, Mago'),
      g: words('Lag, Controle, Pixel, Combo, Mapa, Loot, Boss'),
      o: words('So Mais Uma, Fase Secreta, Aperta Start, Chefe Final, Vida Extra, Culpa Do Lag, Missao Soneca'),
      x: words('Sobe De Nivel, Joga, Arcade, Virtual, Digital, Pixel, Turbo, Na Partida'),
    },
    patterns: ['{n} {a}', '{r} Do {g}', '{o}'],
    keywordPatterns: ['{k} {x}', 'Chefe {k}', '{k} Do {g}', '{k} {n}'],
  },
  aesthetic: {
    slots: {
      n: words('Cartas, Chuva, Lua, Flores, Noites, Brisa, Tardes, Versos, Petalas, Nuvens'),
      m: words('Abril, Papel, Seda, Lavanda, Inverno, Outubro, Linho, Veludo, Outono'),
      o: words('Quase Outono, Alma De Papel, Entre Versos, Azul Suave, Cafe E Chuva, Luz De Domingo, Onde Mora O Mar'),
    },
    patterns: ['{n} De {m}', '{n} E {n}', '{o}'],
    keywordPatterns: ['{k} E {n}', '{k} De {m}', 'Cartas A {k}', '{k} Em {m}', 'Versos De {k}'],
  },
  professional: {
    slots: {
      v: words('Escreve, Programa, Cria, Edita, Desenha, Ensina, Traduz'),
      h: words('Digital, Online, Web, Lab, Studio, Projetos, Design'),
      p: words('Oi, Sou, Por, Estudio, Equipe, Com'),
      n: words('Norte, Cedro, Farol, Papel, Bussola, Prisma, Horizonte, Moldura'),
      c: words('Tinta, Codigo, Linha, Cor, Texto, Forma, Grade, Lapis'),
    },
    patterns: ['Estudio {n}', '{n} {h}', '{c} E {c}'],
    keywordPatterns: ['{k} {v}', '{p} {k}', '{k} {h}', '{kn}'],
  },
};
