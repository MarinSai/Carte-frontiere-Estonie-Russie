// Textes de la carte en trois langues. La langue est choisie à la compilation (VITE_LANGUE = fr, es ou it).
const MILLIERS = { fr: ' ', es: '.', it: '.' };
export const LANGUES = {
  fr: {
    lang: 'fr',
    titre: 'L’Estonie ferme mardi 1er décembre sa frontière routière avec la Russie',
    chapo: 'Points de passage frontaliers avec la Russie au 1er décembre 2026. L’Estonie suspend pour six mois ses cinq points routiers ; les plus proches encore ouverts se trouvent en Lettonie.',
    source: 'Sources : Police et garde-frontières d’Estonie (PPA), Maksu- ja Tolliamet, gouvernement finlandais, ministère letton des Affaires étrangères, ERR, LSM, Natural Earth · Carte : Le Grand Continent',
    cle: ['Fermé le 1er décembre 2026', 'Fermé auparavant', 'Ouvert', 'Voie ferrée (fret seulement)'],
    carte: 'Carte de l’Estonie, du sud de la Finlande et de l’est de la Lettonie montrant les points de passage frontaliers avec la Russie : les cinq points routiers estoniens, fermés le 1er décembre 2026, les points finlandais fermés depuis décembre 2023, et les deux points routiers lettons de Grebneva et Terehova, encore ouverts.',
    pays: { est: 'Estonie', lva: 'Lettonie', fin: 'Finlande', rus: 'Russie', blr: 'Biélorussie' },
    mers: { finlande: ['Golfe', 'de Finlande'], riga: ['Golfe', 'de Riga'], baltique: ['Mer', 'Baltique'], peipous: ['Lac', 'Peïpous'], ladoga: ['Lac', 'Ladoga'] },
    villes: { tallinn: 'Tallinn', riga: 'Riga', helsinki: 'Helsinki', spb: 'Saint-Pétersbourg', pskov: 'Pskov', tartu: 'Tartu' },
    tetes: { narva: 'Narva', sudest: 'Sud-est de l’Estonie', lettonie: 'Lettonie', lettonieSous: 'Les plus proches encore ouverts', finlande: 'Finlande', finlandeSous: 'Huit points routiers fermés depuis décembre 2023', finlandeSousE: ['Huit points routiers fermés', 'depuis décembre 2023'] },
    passages: (n) => `${n} passages en 2025`,
    items: {
      narva1: ['Narva-1', null], narva2: ['Narva-2', 'fermé depuis 2022'], narvaRail: ['Voie ferrée', 'fret maintenu'],
      saatse: ['Saatse', 'piétons seulement'], koidulaRail: ['Koidula', 'rail, fermé en juillet 2026'], koidula: ['Koidula', null], luhamaa: ['Luhamaa', null],
      pededze: ['Pededze', 'fermé en 2023'], vientuli: ['Vientuli', 'fermé en 2023'],
      grebneva: ['Grebneva', 'véhicules, sur réservation'], karsavaRail: ['Karsava', 'rail, fermé en juillet 2026'],
      zilupeRail: ['Zilupe', 'rail, fret'], terehova: ['Terehova', 'véhicules, sur réservation'],
      vaalimaa: 'Vaalimaa', nuijamaa: 'Nuijamaa', imatra: 'Imatra', vainikkala: 'Vainikkala'
    },
    vol: (n) => `${n} km à vol d’oiseau`
  },
  es: {
    lang: 'es',
    titre: 'Estonia cierra el martes 1 de diciembre su frontera por carretera con Rusia',
    chapo: 'Pasos fronterizos con Rusia el 1 de diciembre de 2026. Estonia suspende durante seis meses sus cinco pasos por carretera; los más cercanos que siguen abiertos están en Letonia.',
    source: 'Fuentes: Policía y Guardia de Fronteras de Estonia (PPA), Maksu- ja Tolliamet, Gobierno de Finlandia, Ministerio de Asuntos Exteriores de Letonia, ERR, LSM, Natural Earth · Mapa: El Grand Continent',
    cle: ['Cerrado el 1 de diciembre de 2026', 'Cerrado anteriormente', 'Abierto', 'Ferrocarril (solo mercancías)'],
    carte: 'Mapa de Estonia, el sur de Finlandia y el este de Letonia que muestra los pasos fronterizos con Rusia: los cinco pasos estonios por carretera, cerrados el 1 de diciembre de 2026, los pasos finlandeses cerrados desde diciembre de 2023 y los dos pasos letones de Grebneva y Terehova, que siguen abiertos.',
    pays: { est: 'Estonia', lva: 'Letonia', fin: 'Finlandia', rus: 'Rusia', blr: 'Bielorrusia' },
    mers: { finlande: ['Golfo', 'de Finlandia'], riga: ['Golfo', 'de Riga'], baltique: ['Mar', 'Báltico'], peipous: ['Lago', 'Peipus'], ladoga: ['Lago', 'Ládoga'] },
    villes: { tallinn: 'Tallin', riga: 'Riga', helsinki: 'Helsinki', spb: 'San Petersburgo', pskov: 'Pskov', tartu: 'Tartu' },
    tetes: { narva: 'Narva', sudest: 'Sureste de Estonia', lettonie: 'Letonia', lettonieSous: 'Los más cercanos que siguen abiertos', finlande: 'Finlandia', finlandeSous: 'Ocho pasos por carretera cerrados desde diciembre de 2023', finlandeSousE: ['Ocho pasos por carretera', 'cerrados desde', 'diciembre de 2023'] },
    passages: (n) => `${n} cruces en 2025`,
    items: {
      narva1: ['Narva-1', null], narva2: ['Narva-2', 'cerrado desde 2022'], narvaRail: ['Ferrocarril', 'mercancías'],
      saatse: ['Saatse', 'solo peatones'], koidulaRail: ['Koidula', 'tren, cerrado desde julio'], koidula: ['Koidula', null], luhamaa: ['Luhamaa', null],
      pededze: ['Pededze', 'cerrado en 2023'], vientuli: ['Vientuli', 'cerrado en 2023'],
      grebneva: ['Grebneva', 'vehículos, con reserva'], karsavaRail: ['Karsava', 'tren, cerrado desde julio'],
      zilupeRail: ['Zilupe', 'tren, mercancías'], terehova: ['Terehova', 'vehículos, con reserva'],
      vaalimaa: 'Vaalimaa', nuijamaa: 'Nuijamaa', imatra: 'Imatra', vainikkala: 'Vainikkala'
    },
    vol: (n) => `${n} km en línea recta`
  },
  it: {
    lang: 'it',
    titre: 'L’Estonia chiude martedì 1º dicembre il confine stradale con la Russia',
    chapo: 'Valichi di frontiera con la Russia al 1º dicembre 2026. L’Estonia sospende per sei mesi i suoi cinque valichi stradali; i più vicini ancora aperti si trovano in Lettonia.',
    source: 'Fonti: Polizia e guardia di frontiera estone (PPA), Maksu- ja Tolliamet, governo finlandese, ministero degli Esteri lettone, ERR, LSM, Natural Earth · Mappa: Il Grand Continent',
    cle: ['Chiuso il 1º dicembre 2026', 'Chiuso in precedenza', 'Aperto', 'Ferrovia (solo merci)'],
    carte: 'Mappa dell’Estonia, della Finlandia meridionale e della Lettonia orientale che mostra i valichi di frontiera con la Russia: i cinque valichi stradali estoni, chiusi il 1º dicembre 2026, i valichi finlandesi chiusi da dicembre 2023 e i due valichi lettoni di Grebneva e Terehova, ancora aperti.',
    pays: { est: 'Estonia', lva: 'Lettonia', fin: 'Finlandia', rus: 'Russia', blr: 'Bielorussia' },
    mers: { finlande: ['Golfo', 'di Finlandia'], riga: ['Golfo', 'di Riga'], baltique: ['Mar', 'Baltico'], peipous: ['Lago', 'Peipus'], ladoga: ['Lago', 'Ladoga'] },
    villes: { tallinn: 'Tallinn', riga: 'Riga', helsinki: 'Helsinki', spb: 'San Pietroburgo', pskov: 'Pskov', tartu: 'Tartu' },
    tetes: { narva: 'Narva', sudest: 'Estonia sud-orientale', lettonie: 'Lettonia', lettonieSous: 'I più vicini ancora aperti', finlande: 'Finlandia', finlandeSous: 'Otto valichi stradali chiusi da dicembre 2023', finlandeSousE: ['Otto valichi stradali', 'chiusi da dicembre 2023'] },
    passages: (n) => `${n} transiti nel 2025`,
    items: {
      narva1: ['Narva-1', null], narva2: ['Narva-2', 'chiuso dal 2022'], narvaRail: ['Ferrovia', 'merci, aperta'],
      saatse: ['Saatse', 'solo pedoni'], koidulaRail: ['Koidula', 'treni, chiuso a luglio 2026'], koidula: ['Koidula', null], luhamaa: ['Luhamaa', null],
      pededze: ['Pededze', 'chiuso nel 2023'], vientuli: ['Vientuli', 'chiuso nel 2023'],
      grebneva: ['Grebneva', 'veicoli, su prenotazione'], karsavaRail: ['Karsava', 'treni, chiuso a luglio 2026'],
      zilupeRail: ['Zilupe', 'treni, merci'], terehova: ['Terehova', 'veicoli, su prenotazione'],
      vaalimaa: 'Vaalimaa', nuijamaa: 'Nuijamaa', imatra: 'Imatra', vainikkala: 'Vainikkala'
    },
    vol: (n) => `${n} km in linea d’aria`
  }
};
export const LANGUE = (import.meta.env.VITE_LANGUE || 'fr');
export const T = LANGUES[LANGUE];
export const nombre = (n) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, MILLIERS[LANGUE]);
