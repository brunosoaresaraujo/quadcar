/* ==========================================================
   QuadCar — dados do estoque
   ----------------------------------------------------------
   Para cadastrar um carro, copie um bloco abaixo e preencha.
   Campos vazios (null ou '') simplesmente não aparecem no site.

   FOTOS
   - Coloque as fotos otimizadas em assets/carros/ com este padrão:
       car-<nome>-1-800.webp   (800 px de largura, usada nos cards)
       car-<nome>-1-1600.webp  (1600 px de largura, usada na galeria)
   - Em "fotos", informe só o começo do nome, sem o tamanho:
       'assets/carros/car-onix-1'
   - A primeira foto é a capa do card.

   Veja o README para o comando que gera os dois tamanhos.
   ========================================================== */

window.QUADCAR_CONTATO = {
  // WhatsApp com DDI + DDD + número, só dígitos. Ex.: '5561999999999'
  // Enquanto estiver vazio, os botões de contato levam para #contato.
  whatsapp: '556199145373'
};

window.QUADCAR_ESTOQUE = [
  {
    id: 'chevrolet-onix',
    marca: 'Chevrolet',
    modelo: 'Onix',
    versao: 'LTZ Automático',
    ano: 2020,
    km: 78000,
    cambio: 'Automático',
    combustivel: '',
    cor: 'Vermelho',
    preco: 63900,
    destaque: false,
    descricao: 'Revisões na concessionária\nChave presencial, reserva e manual\nPelículas Windowblue\nCarro lacrado\nInterior impecável, sem nenhum detalhe\nLaudo cautelar',
    fotos: [
      'assets/carros/car-onix-1',
      'assets/carros/car-onix-2',
      'assets/carros/car-onix-3',
      'assets/carros/car-onix-4',
      'assets/carros/car-onix-5'
    ]
  },
  {
    id: 'ford-focus',
    marca: 'Ford',
    modelo: 'Focus',
    versao: 'SE AT 2.0 S',
    ano: 2015,
    km: 175900,
    cambio: 'Automático',
    combustivel: '',
    cor: 'Branco',
    preco: 50900,
    destaque: false,
    descricao: 'Revisão feita recentemente\nChave reserva e manual\nCarro íntegro e confiável\nInterior impecável, sem detalhes\nLaudo cautelar',
    fotos: [
      'assets/carros/car-focus-3',
      'assets/carros/car-focus-2',
      'assets/carros/car-focus-5',
      'assets/carros/car-focus-1',
      'assets/carros/car-focus-4'
    ]
  },
  {
    id: 'toyota-sw4',
    marca: 'Toyota',
    modelo: 'SW4',
    versao: 'SRX',
    ano: 2021,
    km: 80000,
    cambio: '',
    combustivel: '',
    cor: 'Prata',
    preco: 259000,
    destaque: false,
    descricao: 'Revisões na concessionária\nChave reserva e manual\nCarro lacrado\nInterior impecável, sem nenhum detalhe\nCarro de garagem',
    fotos: [
      'assets/carros/car-sw4-2',
      'assets/carros/car-sw4-1'
    ]
  },
  {
    id: 'jeep-renegade',
    marca: 'Jeep',
    modelo: 'Renegade',
    versao: '1.8 Sport',
    ano: 2016,
    km: 96000,
    cambio: '',
    combustivel: '',
    cor: 'Vermelho',
    preco: 65800,
    destaque: false,
    descricao: 'Revisões na concessionária até 90 mil km\nChave reserva e manual\nTeto solar panorâmico\nCarro totalmente íntegro, mecânica e lataria\nLaudo cautelar',
    fotos: [
      'assets/carros/car-renegade-2',
      'assets/carros/car-renegade-1',
      'assets/carros/car-renegade-4',
      'assets/carros/car-renegade-3',
      'assets/carros/car-renegade-5'
    ]
  }
];
