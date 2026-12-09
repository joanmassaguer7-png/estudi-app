// Curs de mostra de l'aspecte «Codi Secret»: ciberseguretat bàsica, per provar l'app
// mentre no hi ha el banc real generat a partir del temari. Mateix format que un paquet importat.

import { CONTENT_FORMAT, FORMAT_VERSION, type ContentPackage } from './package'
import type { Question, Subtopic, Topic } from './types'

const COURSE = 'ciberseguretat-mostra'
const created = '2026-12-09T00:00:00.000Z'

const topics: Topic[] = [
  { id: 'c1', courseId: COURSE, number: '1', title: 'Fonaments de ciberseguretat', order: 1, createdAt: created },
  { id: 'c2', courseId: COURSE, number: '2', title: 'Contrasenyes i autenticació', order: 2, createdAt: created },
  { id: 'c3', courseId: COURSE, number: '3', title: 'Enginyeria social i programari maliciós', order: 3, createdAt: created },
]

const subtopics: Subtopic[] = [
  {
    id: 'c1-1', courseId: COURSE, topicId: 'c1', number: '1.1', title: 'El triangle CIA', order: 1,
    content: 'La seguretat de la informació es basa en tres principis: confidencialitat (només hi accedeix qui està autoritzat), integritat (la informació no s’altera sense autorització) i disponibilitat (és accessible quan es necessita).',
  },
  {
    id: 'c1-2', courseId: COURSE, topicId: 'c1', number: '1.2', title: 'Amenaces, vulnerabilitats i riscos', order: 2,
    content: 'Una vulnerabilitat és una debilitat d’un sistema. Una amenaça és qualsevol cosa que pot aprofitar-la. El risc combina la probabilitat que passi i l’impacte que tindria. Les actualitzacions corregeixen vulnerabilitats conegudes.',
  },
  {
    id: 'c2-1', courseId: COURSE, topicId: 'c2', number: '2.1', title: 'Contrasenyes segures', order: 1,
    content: 'Una bona contrasenya és llarga, única per a cada servei i difícil d’endevinar. Una frase de pas de diverses paraules és més segura i més fàcil de recordar. Un gestor de contrasenyes les guarda xifrades.',
  },
  {
    id: 'c2-2', courseId: COURSE, topicId: 'c2', number: '2.2', title: 'Doble factor d’autenticació', order: 2,
    content: 'L’autenticació de dos factors combina dues coses diferents: una cosa que saps (contrasenya), una que tens (mòbil, clau física) o una que ets (empremta). Encara que algú robi la contrasenya, li falta el segon factor.',
  },
  {
    id: 'c3-1', courseId: COURSE, topicId: 'c3', number: '3.1', title: 'Pesca de credencials (phishing)', order: 1,
    content: 'El phishing intenta enganyar perquè donis credencials o dades fent-se passar per una entitat de confiança. Senyals: urgència, remitent estrany, enllaços que no coincideixen amb el domini real i peticions de dades.',
  },
  {
    id: 'c3-2', courseId: COURSE, topicId: 'c3', number: '3.2', title: 'Programari maliciós', order: 2,
    content: 'El programari maliciós (malware) inclou virus, cucs, troians i ransomware. El ransomware xifra els fitxers i demana un rescat. Les còpies de seguretat fora de línia i les actualitzacions en són les millors defenses.',
  },
]

let n = 0
function q(subtopicId: string, concept: string, text: string, options: string[], correctIndex: number, explanation: string): Question {
  const sub = subtopics.find((s) => s.id === subtopicId)!
  n++
  return {
    id: `${subtopicId}-q${n}`, courseId: COURSE, topicId: sub.topicId, subtopicId, concept, text, options, correctIndex, explanation,
    generation: { source: 'mostra', createdAt: created },
  }
}

const questions: Question[] = [
  q('c1-1', 'confidencialitat', 'Quin principi es vulnera si algú sense permís llegeix un fitxer?', ['La confidencialitat', 'La integritat', 'La disponibilitat', 'La traçabilitat'], 0, 'La confidencialitat garanteix que només hi accedeix qui està autoritzat.'),
  q('c1-1', 'integritat', 'Quin principi es vulnera si algú canvia les dades d’una factura sense autorització?', ['La confidencialitat', 'La integritat', 'La disponibilitat', 'L’autenticació'], 1, 'La integritat garanteix que la informació no s’altera sense autorització.'),
  q('c1-1', 'disponibilitat', 'Un atac fa caure el web d’una botiga i ningú hi pot comprar. Quin principi afecta?', ['La integritat', 'La confidencialitat', 'La disponibilitat', 'El no repudi'], 2, 'La disponibilitat garanteix que el servei és accessible quan es necessita.'),
  q('c1-1', 'CIA VF', 'Les sigles CIA del triangle de seguretat corresponen a confidencialitat, integritat i disponibilitat.', ['Vertader', 'Fals'], 0, 'Vertader: Confidentiality, Integrity, Availability.'),
  q('c1-2', 'vulnerabilitat', 'Què és una vulnerabilitat?', ['Una debilitat d’un sistema que es pot aprofitar', 'Un atacant que vol entrar al sistema', 'Una còpia de seguretat antiga', 'Un tipus de xifratge'], 0, 'La vulnerabilitat és la debilitat; l’amenaça és qui o què la pot aprofitar.'),
  q('c1-2', 'risc', 'Com es valora el risc?', ['Combinant la probabilitat i l’impacte', 'Només per la mida de l’empresa', 'Pel nombre d’ordinadors', 'Pel preu de l’antivirus'], 0, 'El risc combina la probabilitat que una amenaça es materialitzi i l’impacte que tindria.'),
  q('c1-2', 'actualitzacions', 'Per què són importants les actualitzacions de programari?', ['Perquè corregeixen vulnerabilitats conegudes', 'Perquè sempre fan l’ordinador més ràpid', 'Perquè esborren els virus antics', 'Perquè canvien les contrasenyes'], 0, 'Moltes actualitzacions tanquen vulnerabilitats que els atacants ja coneixen.'),
  q('c1-2', 'amenaça VF', 'Una amenaça i una vulnerabilitat són exactament el mateix.', ['Vertader', 'Fals'], 1, 'Fals: la vulnerabilitat és la debilitat i l’amenaça és el que la pot aprofitar.'),
  q('c2-1', 'contrasenya llarga', 'Quina contrasenya és més segura?', ['groc-tren-pluja-mapa-57', 'Maria1990', 'P@ssw0rd', '123456789'], 0, 'Una frase de pas llarga i poc previsible és més difícil d’endevinar que una paraula comuna amb canvis.'),
  q('c2-1', 'reutilitzar', 'Per què no s’ha de fer servir la mateixa contrasenya a diversos serveis?', ['Si se’n filtra una, totes les comptes queden exposades', 'Perquè els serveis no ho permeten', 'Perquè caduca abans', 'Perquè és més difícil de recordar'], 0, 'Si un servei pateix una filtració, els atacants proven la mateixa contrasenya a tot arreu.'),
  q('c2-1', 'gestor', 'Què fa un gestor de contrasenyes?', ['Guarda les contrasenyes xifrades i en pot generar de noves', 'Envia les contrasenyes per correu a l’usuari', 'Elimina la necessitat de tenir contrasenyes', 'Les comparteix amb els companys'], 0, 'El gestor les desa xifrades i permet tenir una contrasenya diferent i forta per a cada servei.'),
  q('c2-1', 'post-it VF', 'Apuntar la contrasenya en un paper enganxat a la pantalla és una pràctica segura.', ['Vertader', 'Fals'], 1, 'Fals: qualsevol persona que passi per davant la pot veure.'),
  q('c2-2', 'factors', 'Quina combinació és un veritable doble factor?', ['Contrasenya i un codi al mòbil', 'Contrasenya i PIN', 'Dues contrasenyes diferents', 'Usuari i contrasenya'], 0, 'Han de ser factors de tipus diferent: una cosa que saps i una cosa que tens.'),
  q('c2-2', 'que ets', 'Quin d’aquests és un factor «una cosa que ets»?', ['L’empremta digital', 'La contrasenya', 'La targeta de coordenades', 'El correu electrònic'], 0, 'Les dades biomètriques són «una cosa que ets».'),
  q('c2-2', 'contrasenya robada', 'Algú ha robat la contrasenya d’un compte amb doble factor. Què l’atura?', ['Que li falta el segon factor', 'Res, ja pot entrar', 'Que la contrasenya caduca', 'L’antivirus'], 0, 'Sense el segon factor (per exemple, el mòbil), la contrasenya sola no n’hi ha prou.'),
  q('c2-2', 'codi per telèfon VF', 'Si algú et truca dient que és del banc i et demana el codi que t’acaba d’arribar, l’hi has de donar.', ['Vertader', 'Fals'], 1, 'Fals: el codi del segon factor no es dona mai a ningú. És un engany habitual.'),
  q('c3-1', 'senyals phishing', 'Quin és un senyal típic d’un correu de phishing?', ['Urgència i un enllaç que no coincideix amb el domini real', 'Un remitent conegut que escriu com sempre', 'Un correu sense enllaços ni adjunts', 'Una signatura amb el nom complet'], 0, 'La urgència i els enllaços enganyosos són els senyals més habituals.'),
  q('c3-1', 'enllaç dubtós', 'Reps un correu del «banc» que et demana entrar per un enllaç. Què és més segur?', ['Entrar escrivint tu mateix l’adreça del banc', 'Clicar l’enllaç i comprovar si sembla real', 'Respondre el correu per preguntar si és real', 'Reenviar-lo als companys perquè ho mirin'], 0, 'Si dubtes, no facis servir l’enllaç: entra pel camí habitual.'),
  q('c3-1', 'enginyeria social', 'Què és l’enginyeria social?', ['Manipular persones perquè donin informació o accés', 'Programar xarxes socials segures', 'Dissenyar la xarxa d’una empresa', 'Un tipus de tallafoc'], 0, 'L’atac va dirigit a la persona, no a la màquina.'),
  q('c3-1', 'smishing VF', 'El phishing també pot arribar per SMS o per missatgeria.', ['Vertader', 'Fals'], 0, 'Vertader: per SMS se’n diu smishing, i per telèfon, vishing.'),
  q('c3-2', 'ransomware', 'Què fa el ransomware?', ['Xifra els fitxers i demana un rescat', 'Mostra publicitat al navegador', 'Fa l’ordinador més lent', 'Envia correus brossa'], 0, 'El ransomware segresta les dades xifrant-les i demana diners per recuperar-les.'),
  q('c3-2', 'defensa ransomware', 'Quina és la millor defensa davant del ransomware?', ['Còpies de seguretat fora de línia i actualitzacions', 'Pagar el rescat ràpidament', 'Apagar l’ordinador cada nit', 'Tenir dos antivirus alhora'], 0, 'Amb còpies fora de línia es poden recuperar les dades sense pagar.'),
  q('c3-2', 'troià', 'Què és un troià?', ['Un programa que sembla útil però amaga una funció maliciosa', 'Un virus que només afecta mòbils', 'Un tallafoc antic', 'Una còpia de seguretat xifrada'], 0, 'Com el cavall de Troia: entra disfressat de programa legítim.'),
  q('c3-2', 'llapis USB VF', 'Connectar un llapis USB trobat al carrer per veure de qui és és una bona idea.', ['Vertader', 'Fals'], 1, 'Fals: pot contenir programari maliciós. És una tècnica d’atac coneguda.'),
]

export const cyberSamplePackage: ContentPackage = {
  format: CONTENT_FORMAT,
  formatVersion: FORMAT_VERSION,
  createdAt: created,
  course: {
    id: COURSE,
    title: 'Ciberseguretat (mostra)',
    description: 'Curs de mostra per provar l’aplicació.',
    contentVersion: 1,
    updatedAt: created,
  },
  syllabus: { topics, subtopics },
  questions,
}
