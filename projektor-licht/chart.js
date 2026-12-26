/* ============================================================
   HUMAN DESIGN ENGINE  v1.0
   Reiner Berechnungs-Motor. Kein Design, keine Grafik, kein Branding.
   Eingabe: Geburtsdatum, -zeit, Zeitzone, Ort, Name
   Ausgabe: vollstaendiges Chart-Objekt als JSON

   ABHAENGIGKEIT (Pflicht):
     astronomy-engine  (MIT-Lizenz, gratis)
     Browser : <script src="https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js"><\/script>
     Node    : npm install astronomy-engine   und unten _ASTRO setzen

   AUFRUF (Browser):
     const chart = HumanDesign.compute("1990-01-01", "11:00", "Europe/Vienna", "Wien", "Lea");
     console.log(chart.type, chart.profile, chart.authority);

   WICHTIG zur Zeitzone:
     Dieser Motor rechnet NICHT den Ortsnamen in eine Zeitzone um.
     Du uebergibst die Zeitzone als IANA-String (z.B. "Europe/Vienna").
     Zum Ermitteln aus Koordinaten eignet sich z.B. tz-lookup.
   ============================================================ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) { module.exports = factory(); }
  else { root.HumanDesign = factory(); }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var _ASTRO = (typeof window !== "undefined" && window.Astronomy) ? window.Astronomy
             : (typeof Astronomy !== "undefined" ? Astronomy : null);

const GATE_ORDER=[17,21,51,42,3,27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60,41,19,13,49,30,55,37,63,22,36,25];
const GATE_DEG=5.625, LINE_DEG=0.9375, OFFSET=3.875;
const CENTERS_G={Kopf:[64,61,63],Ajna:[47,24,4,17,43,11],Kehle:[62,23,56,35,12,45,33,8,31,20,16],G:[1,13,25,46,2,15,10,7],Herz:[21,40,26,51],Milz:[48,57,44,50,32,28,18],Sakral:[34,5,14,29,59,9,3,42,27],Emotional:[36,22,37,6,49,55,30],Wurzel:[58,38,54,53,60,52,19,39,41]};
const GATE_TO_CENTER={}; for(const c in CENTERS_G) for(const g of CENTERS_G[c]) GATE_TO_CENTER[g]=c;
const CHANNELS=[[1,8],[2,14],[3,60],[4,63],[5,15],[6,59],[7,31],[9,52],[10,20],[10,34],[10,57],[11,56],[12,22],[13,33],[16,48],[17,62],[18,58],[19,49],[20,34],[20,57],[21,45],[23,43],[24,61],[25,51],[26,44],[27,50],[28,38],[29,46],[30,41],[32,54],[34,57],[35,36],[37,40],[39,55],[42,53],[47,64]];
const MOTORS=new Set(['Sakral','Herz','Emotional','Wurzel']);
const SWE={Merkur:'Mercury',Venus:'Venus',Mars:'Mars',Jupiter:'Jupiter',Saturn:'Saturn',Uranus:'Uranus',Neptun:'Neptune',Pluto:'Pluto'};
const BODIES=['Sonne','Erde','Mond','Nordknoten','Suedknoten','Merkur','Venus','Mars','Jupiter','Saturn','Uranus','Neptun','Pluto'];
const _deg=x=>((x*180/Math.PI)%360+360)%360;

const TYPE_FULL={
  "Generator":["Warten und auf das Leben reagieren","Frustration","Zufriedenheit"],
  "Manifestierender Generator":["Reagieren, dann informieren","Frustration & Wut","Zufriedenheit"],
  "Manifestor":["Informieren, dann handeln","Wut","Frieden"],
  "Projektor":["Auf die Einladung warten, erkannt werden","Bitterkeit","Erfolg"],
  "Reflektor":["Einen Mondzyklus (28 Tage) abwarten","Enttäuschung","Überraschung"]};
const DEFINITION_NAMES=["Keine Definition","Einfache Definition (Single)","Split-Definition","Dreifach-Split (Triple Split)","Vierfach-Split (Quadruple Split)"];
const LEFT_ANGLE=new Set(["5/1","5/2","6/2","6/3"]), JUXTA=new Set(["4/1"]);
const GATE_TALENT={"1":{"t":"Kreativität","d":"Du kannst kreativ und originell sein. Du verfügst über viel Kraft, um deine Pläne und Ideen effektiv in die Praxis umzusetzen und deine Ziele zu erreichen. Du arbeitest vermutlich am liebsten allein."},"2":{"t":"Orientierung","d":"Deine innere Führung gibt dir Orientierung für deinen Lebensweg. Du erhältst durch sie Impulse, die dir deine Richtung zeigen. Sie können deinem Verstand manchmal auch unlogisch oder unvernünftig erscheinen."},"3":{"t":"Veränderungen","d":"Du hast die Kraft, Veränderungen zu bewirken und bist immer bereit, etwas ganz Neues zu versuchen. Du möchtest aus bestehenden Strukturen ausbrechen, einen Wechsel vorantreiben und eine Neuordnung erschaffen."},"4":{"t":"Eigene Theorien entwickeln","d":"Dein Verstand versucht, für alles eine logische Erklärung zu finden. Du bist daher ein hervorragender Problemlöser und hast auf fast alles eine Antwort."},"5":{"t":"Rhythmus","d":"Hier geht es um das richtige Timing, um das Abwarten können, um Gewohnheiten, den Rhythmus der täglichen Routine und um das Tempo, indem du etwas tust."},"6":{"t":"Besonnenheit - Behutsamkeit","d":"Dieses Tor steuert unsere Emotionen und stellt uns 'emotionale Intelligenz' zur Verfügung. Es vermittelt uns über ein Gefühl, ob es für uns ratsam ist, sich mit einer bestimmten Sache oder Person näher einzulassen oder nicht."},"7":{"t":"Strategie","d":"Dieses Tor ermöglicht dir, andere in die Zukunft zu führen. Du kannst gut erkennen, was nötig ist, um ein bestimmtes Ziel zu erreichen und hast ein besonderes Talent für Strategien und Pläne."},"8":{"t":"Sich in Gruppen einbringen","d":"Du kannst deine Fähigkeiten gut in Gruppen und Gemeinschaften einbringen und deren Ziele mit Aufrichtigkeit und Kreativität voranbringen."},"9":{"t":"Konzentration auf Details","d":"Du hast die Fähigkeit, die Feinheiten und Details zu erkennen, auf die es für die erfolgreiche Umsetzung eines Vorhabens ankommt."},"10":{"t":"Authentizität","d":"Du hast die Gabe, dich anderen gegenüber authentisch zu zeigen. Das hat großen Einfluss: Mit deinem authentischen Auftreten inspirierst du andere, sich selbst ebenfalls natürlich und authentisch zu verhalten."},"11":{"t":"Ideen","d":"Du suchst häufig nach neuen Impulsen und entwickelst neue Ideen. Dabei geht es nicht darum, ob deine Ideen auch umgesetzt werden: Sie dienen in erster Linie nur dazu, dass andere, mit denen du in Kontakt stehst, dadurch angeregt…"},"12":{"t":"Gefühle ausdrücken","d":"Du hast ein Bedürfnis, deine Gefühle auszudrücken und kannst dies auf eine angemessene Art und Weise tun."},"13":{"t":"Achtsamkeit","d":"Dieses Tor bringt ein besonderes Potenzial für Offenheit, Achtsamkeit und die Fähigkeit zum Zuhören mit sich."},"14":{"t":"Arbeitskraft","d":"Dir steht eine große Arbeitskraft zur Verfügung und du arbeitest gern. Wenn du Dinge tust, zu denen du Lust hast, verfügst du über sehr viel Kraft und große Ausdauer. Für dich ist es auch wichtig, anderen zu helfen."},"15":{"t":"Flexibilität","d":"Du kannst dich gut auf wechselnde Umstände einstellen und auch mit Extremsituationen gut umgehen. Du bist vielseitig, tolerant und akzeptierst, dass Menschen nun mal unterschiedlich und oft auch gegensätzlich sind."},"16":{"t":"Begeisterungsfähigkeit -Identifikation","d":"Leidenschaft, um neue Fähigkeiten zu entwickeln oder zu verfeinern, Perfektionismus, üben üben üben"},"17":{"t":"Meinungen","d":"Du bildest dir deine Meinungen auf Grundlage von Logik. Du bist offen für die Meinung anderer, diskutierst gerne und stellst anderen deine eigenen Standpunkte gerne dar."},"18":{"t":"Korrigieren und verbessern","d":"Du besitzt ein sehr gutes Urteilsvermögen und eine angeborene Freude daran, Fehler zu finden und Kritik zu äußern. Du strebst nach Perfektion und hast den Drang, andere (insbesondere das andere Geschlecht!) herauszufordern."},"19":{"t":"Bedürfnisse","d":"Du hast den Antrieb, die emotionalen und materiellen Bedürfnisse von anderen zu befriedigen. Du möchtest, dass andere dich gernhaben und willst Teil einer Gruppe, eines Teams oder einer Familie sein - und dort gebraucht werden."},"20":{"t":"Gegenwärtigkeit im Jetzt","d":"Dieses Tor fordert dich auf, Vergangenheit und Zukunft loszulassen. Hier geht es darum, dass, was gegenwärtig gerade geschieht, wahrzunehmen."},"21":{"t":"Macht und Kontrolle","d":"Du kannst dominant sein und magst es nicht, bevormundet zu werden. Auch willst du keinen Vorgesetzten haben, der dir sagt, was du tun sollst."},"22":{"t":"Stimmungen und Launen","d":"Dieses Tor kann für starke Gefühlsschwankungen sorgen. Je nach Stimmung wirkst du auf andere dann anziehend oder distanzierend. Du kannst alle faszinieren, wenn du gut gelaunt bist."},"23":{"t":"Klarheit und Ausdruck","d":"Du kannst gut reden und Informationen vermitteln, denn du hast die Fähigkeit, dein Wissen sprachlich klar auszudrücken. Andere können deine Wortbeiträge als sehr offen, direkt oder manchmal auch als schroff empfinden."},"24":{"t":"Innenschau","d":"Du hast die Gabe, dich selbst zu hinterfragen und tief in dich hineinzuschauen. So kannst du erkennen, was wahr ist. Auch hast du den Antrieb, für bestimmte Fragen Lösungen zu finden."},"25":{"t":"Unschuld – Natürlichkeit","d":"Du hast großes Vertrauen in das Leben und trägst eine zarte, kindliche Unschuld und Natürlichkeit in dir. Das liegt daran, dass dich dieses Tor mit der bedingungslosen Liebe verbindet. Du bist ein zartes Wesen."},"26":{"t":"Taktik","d":"Du verfügst über eine hohe Gedächtnisleistung und erinnerst dich daran, was erfolgreich war. Daher hast du das Talent, mit möglichst geringem Aufwand ein bestmögliches Ergebnis zu erzielen."},"27":{"t":"Fürsorge","d":"Dieses Tor bringt die Energie zum Hegen, Pflegen und Nähren. Du hast viel Mitgefühl mit anderen. Und du hast das Bedürfnis, Kranken und Schwachen zu helfen und dich um sie zu kümmern."},"28":{"t":"Risiken eingehen","d":"Was macht das Leben lebenswert? Was lässt dich lebendig fühlen? Um diesen Fragen auf den Grund zu gehen bist du bereit, hohe Risiken einzugehen."},"29":{"t":"Ausdauer und Verbindlichkeit","d":"Dieses Tor stellt dir die Ausdauer zur Verfügung, um auch in schwierigen Situationen nicht aufzugeben, sondern durchhalten zu können. Diese Beharrlichkeit ist dein Weg zum Erfolg."},"30":{"t":"Sehnsucht nach neuen Erfahrungen","d":"Es gibt ein tiefes Bedürfnis nach Gefühlserfahrungen in dir. Du liebst die Abwechslung, möchtest neue Erfahrungen sammeln und alles Mögliche ausprobieren."},"31":{"t":"Führung","d":"Du hast die Gabe, großen Einfluss auf andere auszuüben. Wenn du sprichst, klingt Autorität in deiner Stimme. Deine Argumente sind logisch und zukunftsorientiert."},"32":{"t":"Kontinuität","d":"Du lebst vermutlich nach festen Prinzipien und Regeln. Langlebigkeit, Beständigkeit und Nachhaltigkeit sind wichtige Werte für dich. Dieses Tor bewirkt eine konservative Haltung."},"33":{"t":"Rückzug","d":"Du hast ein gutes Gedächtnis und kannst dich sehr gut und lange an Erlebtes erinnern. Rückzug stärkt dich, weil du auf diese Weise alles, was du gehört oder erfahren hast, verarbeiten kannst."},"34":{"t":"Macht und Stärke","d":"Tor 34 ist das Tor der reinen Kraft – es bringt dir pure Power und Tatendrang. Du kannst damit sehr viel bewegen. Setz diese Energie für das ein, was dich wirklich zieht, dann wirkst du stark und unabhängig."},"35":{"t":"Fortschritt","d":"Du hast ein besonderes Gespür dafür, wann eine Veränderung ansteht und etwas Neues kommen muss. Du bist ein Multitalent und möchtest vieles ausprobieren und erleben."},"36":{"t":"Berührbarkeit","d":"In deiner Wahrnehmung spielen Gefühle eine besonders große Rolle. Du bist emotional berührbar, sei es durch das Schicksal anderer, durch Geschichten oder Filme."},"37":{"t":"Freundschaft – Familie","d":"Du bist bereit, andere zu unterstützen und nährst auf diese Weise deinen Partner, die Familie, Freunde und Gemeinschaften. Du verfügst über ein hohes Maß an Loyalität, Treue und Wärme."},"38":{"t":"Beharrlichkeit","d":"Dieses Tor unterstützt dich darin, deinen eigenen, ganz individuellen Weg zu gehen und ihn gegenüber Andersdenkenden zu verteidigen. Statt dem Mainstream zu folgen, willst du unabhängig sein und so leben, wie es dir entspricht."},"39":{"t":"Provokation","d":"Du reizt andere gerne, um deren Aufmerksamkeit zu bekommen und Gefühle in ihnen auszulösen. Du neckst andere gerne, stupst an und hast Spaß daran, den schlafenden Tiger in anderen zu wecken."},"40":{"t":"Alleinsein – Einsamkeit","d":"Du arbeitest viel, gerne und effizient. Doch um das längerfristig durchzuhalten, ist Abgrenzung und eine gute Work-Life-Balance notwendig. Mehr als andere brauchst du daher das Alleinsein."},"41":{"t":"Hoffnung – Fantasie","d":"Dieses Tor bringt die Verringerung oder Begrenzung bestimmter Ressourcen in deinem Leben mit sich. Etwas wird begrenzt oder vermindert, um auf diese Weise deine Entwicklung voranzutreiben. Ein Mangel kann große Kräfte freisetzen."},"42":{"t":"Wachstum – Abschluss","d":"Dieses Tor liefert Energie für Wachstum, auch für materielles. Wachstum wird erreicht, indem du mit Ausdauer und Durchhaltevermögen begonnene Projekte, Aufgaben oder Zyklen zum Abschluss bringst."},"43":{"t":"Einsicht","d":"Es gibt eine innere Stimme in dir, die dir ganz plötzlich und unerwartet Einsichten vermittelt. Plötzlich fällt der Groschen, plötzlich hast du eine brillante Idee."},"44":{"t":"Kooperation – Zusammenarbeit","d":"Dieses Tor enthält die Erinnerung daran, was bisher zu der Erfüllung deiner materiellen Bedürfnisse geführt hat."},"45":{"t":"Sammlung und Vermehrung","d":"Du stehst gerne im Mittelpunkt einer Gemeinschaft und hast die Fähigkeit, Menschen zusammenzubringen. Du hast die Gabe, für die materiellen Bedürfnisse einer Gemeinschaft (z.B."},"46":{"t":"Voran streben","d":"Du hast die Gabe, Chancen zu erkennen, die sich dir in einem bestimmten Moment bieten."},"47":{"t":"Interpretation","d":"Es gibt den Druck in dir, die Vergangenheit erklären zu wollen und den Sinn hinter all den Erfahrungen zu finden. Warum ist das passiert? Worum ging es dabei?"},"48":{"t":"Tiefe","d":"Dieses Tor beinhaltet ein instinktives Gedächtnis, ein Archiv von Wissen, dass Vorlagen und Muster enthält. Dies kannst du nutzen, um auf kreative Weise viele praktische Lösungen für die Probleme der Gesellschaft zu finden."},"49":{"t":"Prinzipien","d":"Du hast klare Prinzipien, nach denen du entscheidest, wen oder was du akzeptierst und wen oder was du ablehnst. Außerdem kannst du gut erkennen, was eine Firma oder Gemeinschaft, in der du lebst oder arbeitest, braucht."},"50":{"t":"Werte","d":"Festlegung der Regeln und Gesetze, die der Fürsorge und dem Wohlergehen einer Familie, Firma oder Gemeinschaft dienen. Die Bestimmung der moralischen Werte."},"51":{"t":"Wettbewerbsfähigkeit – Schock – Aufregung","d":"Dieses Tor bringt die Kraft, mit anderen konkurrieren zu können. Diese Kraft wird zusätzlich gestärkt von deinem Willen und deinem Mut."},"52":{"t":"Ruhe","d":"In der Ruhe liegt die Kraft: Dieses Tor veranlasst dich, dich zeitweise zurückzuziehen und die Ruhe zu suchen."},"53":{"t":"Neues beginnen – Neuanfang","d":"Es gibt in dir von Zeit zu Zeit den Antrieb, etwas Neues zu beginnen. Dies können neue Ideen, Konzepte, Projekte oder auch Beziehungen sein. Denn Aufgabe dieses Tores ist, einen Anstoß zu geben, damit etwas Neues beginnen kann."},"54":{"t":"Ehrgeiz","d":"Dieses Tor liefert die Kraft, Ehrgeiz zu entwickeln. Ehrgeiz treibt uns an, uns weiterzuentwickeln und unsere Ziele zu erreichen."},"55":{"t":"Fülle","d":"Ob du Fülle erlebst oder nicht, ist von deiner geistigen Haltung abhängig. Deine geistige Haltung und dein Bewusstsein werden wiederum von deinen momentanen Gefühlen beeinflusst, von der Stimmung, in der du gerade bist."},"56":{"t":"Anregung – Geschichtenerzähler","d":"Sucht nach Anregungen, ist neugierig, abenteuerlustig, Geschichten auszuschmücken und anzureichern"},"57":{"t":"Klarheit – Wachheit","d":"Dieses Tor bringt die Fähigkeit, den jeweiligen Moment mit großer, intuitiver Klarheit zu erfassen. Deine Intuition vermittelt dir ein Gefühl dafür, was sicher, gesund und gut für dich ist und was nicht."},"58":{"t":"Lebensfreude","d":"Dieses Tor liefert dir die Energie und Vitalität, um das Leben in unbeschwerter Heiterkeit zu genießen."},"59":{"t":"Intimität – Verführung","d":"Die Energie dieses Tores ermöglicht es dir, Mauern einzureißen, die Menschen um sich herum aufgebaut haben."},"60":{"t":"Weiterentwicklung","d":"Energie die dazu drängt, voranzukommen und sich weiterzuentwickeln, Quelle der Melancholie."},"61":{"t":"Universelle Weisheit – Erforschung","d":"Das Unbekannte, Neuland, Geheimnisse. Erforscht die Wahrheit dahinter. Wissenwollen bleibt das ganze Leben."},"62":{"t":"Details","d":"Detailgenauigkeit ermöglicht es dir, Dinge besser verstehen zu können und besondere Leistungen zu erbringen. Dabei hilft dir deine Disziplin, Vorsicht und Geduld."},"63":{"t":"Überprüfung – Zweifel","d":"Dieses Tor erzeugt Unsicherheit, Zweifel und Misstrauen, gefolgt von einer Forderung nach Beweisen. Dinge werden solange angezweifelt, bis klar ist, dass es keine Zweifel mehr gibt. Sorgt manchmal für Unsicherheit und Zögern."},"64":{"t":"Reflexion","d":"Tor 64 ist der mentale Druck zur Reflexion der Vergangenheit, um die Bedeutung von Erfahrungen zu finden."}};
const TYPE_TEXT={
  "Generator":"Du bist hier, um das zu tun, was dich wirklich erfüllt. Deine sakrale Energie ist unerschöpflich, wenn du auf das reagierst, was sich richtig anfühlt – warte auf das Echo deines Bauchgefühls, statt dich zu etwas zu zwingen.",
  "Manifestierender Generator":"Du bist ein Mensch der Tat, mit viel Tempo: Du reagierst, springst schnell ins Tun und überspringst gern Schritte. Wenn du die Menschen um dich herum informierst, bevor du loslegst, läuft dein Weg viel runder.",
  "Manifestor":"Du bist hier, um zu initiieren und Dinge in Bewegung zu bringen. Du brauchst niemandes Erlaubnis – aber wenn du andere informierst, bevor du handelst, gibt es weniger Widerstand.",
  "Projektor":"Du bist von Natur aus beobachtend und begleitend: Du erkennst Menschen und Systeme klar. Deine Energie wirkt am stärksten, wenn du auf echte Einladungen wartest und gesehen wirst – statt dich anzubieten oder zu drängen.",
  "Reflektor":"Du bist ein seltener Spiegel deiner Umgebung – sensibel und weise. Gib dir Zeit (etwa einen Mondzyklus) für große Entscheidungen und achte darauf, an Orten und bei Menschen zu sein, die dir guttun."};
const PROFILE_TEXT={
  "1/3":"forschend & experimentierend – du brauchst ein sicheres Fundament an Wissen und lernst das Leben durch Ausprobieren, Fehler ausdrücklich inklusive.",
  "1/4":"forschend & vernetzend – du gehst gründlich in die Tiefe und teilst dein Wissen vor allem über deine engen Beziehungen.",
  "2/4":"natürlich begabt & vernetzend – du hast Talente, die andere in dir sehen; dein Netzwerk ruft dich heraus, während du deinen Rückzug brauchst.",
  "2/5":"natürlich begabt & lösungsstark – du brauchst Rückzug, wirst aber von außen für praktische Lösungen gerufen.",
  "3/5":"experimentierend & lösungsstark – du lernst durch Versuch und Irrtum und wirst von anderen für Lösungen herangezogen.",
  "3/6":"experimentierend & Vorbild – erst probierst du viel aus, später wirst du zu einem weisen, klar blickenden Menschen und zum Vorbild.",
  "4/6":"vernetzend & Vorbild – deine Beziehungen tragen dich, und du reifst Schritt für Schritt in die Vorbildrolle.",
  "4/1":"vernetzend & forschend – du stehst auf einem festen Fundament und wirkst über deine Beziehungen (ein sehr fixes Lebensthema).",
  "5/1":"lösungsstark & forschend – Menschen projizieren Erwartungen auf dich; mit fundiertem Wissen findest du praktische Lösungen.",
  "5/2":"lösungsstark & natürlich begabt – du wirst für Lösungen gerufen, brauchst aber deinen Rückzug, um aufzutanken.",
  "6/2":"Vorbild & natürlich begabt – du durchläufst drei Lebensphasen und wirst zur authentischen, weisen Vorbildfigur.",
  "6/3":"Vorbild & experimentierend – du lernst intensiv durchs Leben und wirst später zu einem abgeklärten, weisen Menschen mit klarem Blick."};
const TYPE_PORTRAIT={
  "Generator":"Du bist ein Mensch mit einer warmen, lebendigen Lebensenergie – einem inneren Motor, der dich trägt, sobald du etwas tust, das dich wirklich erfüllt. Dann kommst du in einen richtigen Flow, in dem dir die Dinge leicht von der Hand gehen, du eine Ausdauer hast wie kaum jemand und deine Begeisterung ganz von selbst auf andere überspringt. Du bist nicht hier, um dich durch Dinge zu quälen, die dir nichts bedeuten, sondern um dich in das zu vertiefen, was dir Freude macht – und darin richtig gut, fast unverzichtbar zu werden. Wenn du auf dein Bauchgefühl hörst und auf das reagierst, was sich stimmig anfühlt, statt dich zu etwas zu zwingen, entfaltet sich deine ganze Kraft. Andere spüren diese Echtheit und kommen gerne in deine Nähe.",
  "Manifestierender Generator":"Du bist ein echtes Energiebündel – schnell, vielseitig und voller Tatendrang. In dir steckt eine kraftvolle Lebensenergie, gepaart mit dem Drang, Dinge sofort umzusetzen, statt lange zu zögern. Du kannst mehrere Sachen gleichzeitig jonglieren, springst mühelos zwischen Themen hin und her und findest oft clevere Abkürzungen, die anderen gar nicht auffallen. Manchmal überspringst du dabei einen Schritt und musst noch einmal zurück – das ist völlig okay, denn genau so lernst du am besten. Wenn du das tust, was dich wirklich begeistert, und die Menschen um dich herum kurz mitnimmst, bevor du lospreschst, bist du kaum zu bremsen und bewegst in erstaunlich kurzer Zeit unglaublich viel.",
  "Manifestor":"Du bist ein Mensch, der Dinge ins Rollen bringt und mutig vorangeht, wo andere noch zögern. In dir steckt die seltene Kraft, aus eigenem Antrieb zu starten, ganz ohne auf grünes Licht oder die Erlaubnis von anderen zu warten. Du gehst gern deinen eigenen Weg, brauchst deine Freiheit und lässt dich nur ungern in enge Vorgaben pressen. Wenn du die Menschen, die deine Schritte betreffen, vorher kurz informierst, nimmst du jede Menge Widerstand aus dem Weg und deine Impulse können sich frei entfalten. Du hast die besondere Gabe, andere mit deinem Tun anzustoßen und Bewegung in Dinge zu bringen, die sonst einfach stehen bleiben würden.",
  "Projektor":"Du bist ein scharfsinniger, aufmerksamer Mensch mit einem feinen, fast untrüglichen Gespür für Menschen und Zusammenhänge. Du erkennst oft auf einen Blick, wie Dinge und Menschen wirklich ticken, siehst, was andere übersehen, und kannst sie genau dorthin führen, wo sie hinwollen. Deine Energie ist nicht dafür gemacht, dauerhaft im Dauerlauf zu funktionieren – du wirkst am stärksten in der Tiefe, nicht in der Masse. Deine besondere Gabe entfaltet sich, wenn deine Sicht eingeladen, gefragt und wirklich gesehen wird; dann fühlst du dich anerkannt und kannst andere mit deiner Klarheit enorm bereichern. Achte gut darauf, dich nicht aufzudrängen oder zu überarbeiten – wenn du auf die richtigen Gelegenheiten wartest, kommen die passenden Menschen ganz von selbst zu dir.",
  "Reflektor":"Du bist ein feinfühliger Spiegel deiner Umgebung – ein seltener, besonderer Mensch, der die Welt ganz anders erlebt als alle anderen. Du nimmst Stimmungen, Energien und Menschen so fein wahr, dass du oft sofort spürst, ob etwas oder jemand stimmig ist. Weil du so durchlässig und offen bist, hat dein Umfeld großen Einfluss auf dich: An den richtigen Orten und mit den richtigen Menschen blühst du auf, an den falschen fühlst du dich schnell erschöpft. Du brauchst keine festen Antworten von heute auf morgen – deine Weisheit entsteht über die Zeit, im Beobachten und im Reifenlassen. Gerade deine Wandelbarkeit ist dein großes Geschenk: Du kannst wie kein anderer widerspiegeln, was wirklich los ist."};
const PROFILE_PORTRAIT={
  "1/3":"Du gehst dem Leben gerne auf den Grund. Erst willst du ein sicheres Fundament an Wissen, dann lernst du durch eigenes Ausprobieren – Fehler und Umwege ausdrücklich inklusive. Genau daraus wird deine echte, gelebte Lebenserfahrung, die dir niemand mehr nehmen kann.",
  "1/4":"Du brauchst ein solides Fundament an Wissen, bevor du dich wirklich sicher fühlst – und dann gibst du es vor allem über deine engen Beziehungen weiter. Dein Weg läuft stark über Menschen, die dich kennen, dir vertrauen und dich weiterempfehlen.",
  "2/4":"In dir stecken natürliche Talente, die andere oft klarer sehen als du selbst. Du brauchst regelmäßig deinen Rückzug, um aufzutanken – und genau dann wirst du von deinem Netzwerk herausgerufen, weil man dich und deine Gaben schätzt. Dieses Wechselspiel aus Alleinsein und Gerufenwerden gehört zu dir.",
  "2/5":"Du hast natürliche Begabungen, die andere in dir erkennen, und brauchst zugleich deine Phasen des Rückzugs. Von außen wird viel auf dich projiziert und du wirst gern für praktische Lösungen gerufen – achte gut darauf, was wirklich deins ist und was nur die Erwartung anderer.",
  "3/5":"Du lernst das Leben durch Versuch und Irrtum – mutig, neugierig und immer bereit, etwas Neues auszuprobieren. Andere sehen in dir den Menschen, der praktische Lösungen findet, und holen dich oft genau dann, wenn es irgendwo brennt.",
  "3/6":"Dein Leben hat zwei Gesichter: In jungen Jahren probierst du viel aus und sammelst durch Versuch und Irrtum jede Menge Erfahrung. Später wirst du zu einem weisen, klar blickenden Menschen und zum Vorbild, das aus all dem Erlebten schöpft.",
  "4/6":"Deine Beziehungen tragen dich durchs Leben – über sie öffnen sich deine Chancen und Möglichkeiten. Gleichzeitig reifst du Schritt für Schritt in eine Vorbildrolle hinein, in der andere von deiner Erfahrung und deiner Echtheit lernen dürfen.",
  "4/1":"Du stehst auf einem festen inneren Fundament und wirkst besonders stark über deine Beziehungen und dein Netzwerk. Dein Lebensthema ist vergleichsweise klar und stabil – im Kern weißt du, wofür du stehst und was du zu geben hast.",
  "5/1":"Menschen projizieren viel auf dich und erwarten oft, dass du Lösungen lieferst. Mit deinem fundierten Wissen findest du tatsächlich die praktischen Lösungen, zu denen andere aufschauen – wichtig ist nur, dass du dich nicht in den Erwartungen anderer verlierst.",
  "5/2":"Du wirst von außen für Lösungen gerufen und kannst Menschen ganz praktisch weiterhelfen – brauchst aber ebenso deinen Rückzug, um deine Kraft zurückzuholen. Dein Weg ist ein feines Gleichgewicht aus Sichtbarkeit und bewusstem Alleinsein.",
  "6/2":"Dein Leben verläuft in drei großen Phasen – erst das mutige Ausprobieren, dann eine Zeit der Beobachtung, schließlich die reife Vorbildrolle. In dir stecken natürliche Talente, und mit den Jahren wirst du zur authentischen, weisen Orientierung für andere.",
  "6/3":"Du lernst intensiv und unmittelbar durchs Leben, mit allen Höhen und Tiefen. Gerade dadurch wächst du Stück für Stück zu einem abgeklärten, weisen Menschen heran, der anderen ganz natürlich zum Vorbild wird."};
const AUTH_PORTRAIT={
  "Emotional (Solarplexus)":"Deine besten Entscheidungen triffst du nicht im ersten Moment, sondern wenn du eine Nacht – oder besser noch ein paar Tage – darüber geschlafen hast. In dir bewegt sich eine emotionale Welle, und erst wenn sie sich beruhigt hat, siehst du wirklich klar. Lass dich darum nie zu einem sofortigen Ja oder Nein drängen: Deine Wahrheit zeigt sich mit der Zeit, nicht auf Knopfdruck.",
  "Sakral":"Auf deine spontane Bauchreaktion kannst du dich voll verlassen: Dein Körper antwortet im Moment mit einem klaren Ja (einem Sog, einem inneren Aufleuchten) oder einem Nein (einem Zusammenziehen, einem Widerwillen). Dieses Bauchgefühl ist verlässlicher als jeder Kopf-Gedanke – und je öfter du ihm folgst, desto deutlicher spricht es zu dir.",
  "Milz":"Du darfst deiner Intuition vertrauen – diesem leisen, ersten Impuls im Hier und Jetzt, der meist nur einmal spricht und selten laut, aber fast immer richtig ist. Wenn du lernst, diesem feinen, spontanen Bauchwissen zu folgen, statt es wegzudenken, führt es dich sicher und gesund durchs Leben.",
  "Herz (Ego/Willenskraft)":"Du entscheidest aus deinem Willen und deinem Herzen heraus: Wenn du etwas wirklich willst und es dir wichtig genug ist, gehst du mit voller Kraft dafür. Versprich nur das, wofür du auch wirklich brennst und Energie hast – dann bist du unschlagbar und stehst voll hinter dem, was du tust.",
  "Selbstprojiziert (G)":"Du findest deine Wahrheit im Sprechen: Wenn du mit Menschen, denen du vertraust, laut aussprichst, was dich bewegt, hörst du an deiner eigenen Stimme heraus, was richtig für dich ist. Du brauchst keinen Rat von außen – nur ein offenes, vertrautes Ohr, das dich einfach reden lässt.",
  "Mental / Umgebung (keine innere Autoritaet)":"Du brauchst den Austausch und die richtige Umgebung, um klar zu sehen. Sprich mit mehreren vertrauten Menschen über das, was ansteht – nicht um dir Rat zu holen, sondern um dich selbst reden zu hören und dein Bild zu klären. Und achte sehr darauf, an Orten und bei Menschen zu sein, die dir guttun, denn deine Umgebung färbt stark auf dich ab.",
  "Lunar (Reflektor)":"Für große Entscheidungen darfst du dir richtig Zeit nehmen – am besten einen ganzen Mondzyklus von rund 28 Tagen. Sprich in dieser Zeit immer wieder mit verschiedenen vertrauten Menschen darüber und spüre nach. Was sich nach Wochen immer noch stimmig anfühlt, ist wirklich deins."};
const CENTER_STRENGTH={Kopf:"eine sprudelnde Quelle an Inspiration und Fragen, die auch andere zum Nachdenken bringen",Ajna:"ein klarer, verlässlicher Verstand, der Konzepte und Ideen sicher greifen kann",Kehle:"ein starker Drang und ein echtes Talent, dich auszudrücken und Dinge auf den Punkt zu bringen",G:"ein stabiles Gefühl für deine Identität, deine Richtung und das, was du wirklich liebst",Herz:"Willenskraft, Mut und ein gesundes Durchsetzungsvermögen",Milz:"ein waches Bauchgefühl für das, was gesund, sicher und gut für dich ist",Sakral:"eine enorme, ausdauernde Lebenskraft, sobald du tust, was dich begeistert",Emotional:"eine große emotionale Tiefe und die Gabe, andere wirklich zu berühren",Wurzel:"ein kraftvoller Antrieb und die Fähigkeit, unter Druck richtig ins Tun zu kommen"};
const CENTER_OPEN={Kopf:"geistige Inspiration und die Fragen und Grübeleien anderer",Ajna:"Meinungen, Konzepte und Denkweisen deiner Umgebung",Kehle:"die Art zu sprechen und die Aufmerksamkeit der Menschen um dich herum",G:"die Suche nach Liebe, Richtung und deinem Platz im Leben",Herz:"Fragen nach Anerkennung, Selbstwert und dem Gefühl, dich beweisen zu müssen",Milz:"Stimmungen rund um Wohlbefinden, Gesundheit und Sicherheit",Sakral:"die Energie und den Arbeitsdrang deines Umfelds",Emotional:"die Gefühle und Stimmungen der Menschen um dich herum",Wurzel:"Druck, Stress und das Tempo deiner Umgebung"};
function joinNat(a){if(a.length<=1)return a[0]||'';return a.slice(0,-1).join(', ')+' und '+a[a.length-1];}
function portrait(r){
  const P=[];
  const t=TYPE_PORTRAIT[r.type]; if(t)P.push(t);
  const pp=PROFILE_PORTRAIT[r.profile]; if(pp)P.push('Mit deinem Profil '+r.profile+' bewegst du dich so durchs Leben: '+pp);
  const au=AUTH_PORTRAIT[r.authority]; if(au)P.push(au);
  const ds=r.centers_defined.map(c=>CENTER_STRENGTH[c]).filter(Boolean);
  if(ds.length)P.push('Was fest und verlässlich in dir angelegt ist – worauf du dich also immer verlassen kannst: '+joinNat(ds.slice(0,5))+'.');
  const oc=r.centers_open.map(c=>CENTER_OPEN[c]).filter(Boolean);
  if(oc.length)P.push('An deinen offenen Stellen bist du besonders feinfühlig und aufnahmefähig. Hier nimmst du viel von außen auf – vor allem '+joinNat(oc.slice(0,3))+'. Das macht dich weise, mitfühlend und anpassungsfähig; achte nur liebevoll darauf, dich dabei nicht selbst zu verlieren oder zu verbiegen.');
  if(r.signature&&r.not_self)P.push('Dein innerer Kompass: Du spürst, dass du im Einklang mit dir lebst, wenn sich '+r.signature+' in dir ausbreitet. Und du merkst, dass du vom Kurs abgekommen bist, sobald sich '+r.not_self+' breitmacht – dann ist es Zeit, sanft zu deinem Weg zurückzufinden.');
  P.push('Und das ist erst der Anfang. Was du hier liest, ist nur ein erster, kleiner Ausschnitt von dir – dein Design steckt voller weiterer Feinheiten, Talente und Schätze. In deinem persönlichen Human Design Me Book erfährst du Schritt für Schritt, wie all diese Anlagen in dir zusammenspielen und wie du sie in deinem Alltag, in deinen Beziehungen und in deinem Beruf wirklich für dich nutzt. Du wirst dich darin garantiert noch viel tiefer wiedererkennen – und endlich ganz verstehen, warum du so bist, wie du bist.');
  return P.map((p,i)=>'<p class="info"'+(i===P.length-1?' style="margin-bottom:0"':'')+'>'+E(p)+'<\/p>').join('');
}

// Inkarnationskreuz-Namen je Personality-Sonne-Tor: [Rechtswinklig, Juxtaposition, Linkswinklig]
const ICROSS={1:["Sphinx 4","Self-Expression","Defiance 2"],2:["Sphinx 2","Driver","Defiance"],3:["Laws","Mutation","Wishes"],4:["Explanation 3","Formulization","Revolution 2"],5:["Consciousness 4","Habits","Separation 2"],6:["Eden 3","Conflict","Plane 2"],7:["Sphinx 3","Interaction","Masks 2"],8:["Contagion 2","Contribution","Uncertainty"],9:["Planning 4","Focus","Identification 2"],10:["Vessel of Love 4","Behavior","Prevention 2"],11:["Eden 4","Ideas","Education 2"],12:["Eden 2","Articulation","Education"],13:["Sphinx","Listening","Masks"],14:["Contagion 4","Empowering","Uncertainty 2"],15:["Vessel of Love 2","Extremes","Prevention"],16:["Planning 2","Experimentation","Identification"],17:["Service","Opinions","Upheaval"],18:["Service 3","Correction","Upheaval 2"],19:["Four Ways 4","Need","Refinement 2"],20:["Sleeping Phoenix 2","Now","Duality"],21:["Tension","Control","Endeavour"],22:["Rulership","Grace","Informing"],23:["Explanation 2","Assimilation","Dedication"],24:["Four Ways","Rationalization","Incarnation"],25:["Vessel of Love","Innocence","Healing"],26:["Rulership 4","Trickster","Confrontation 2"],27:["Unexpected","Caring","Alignment"],28:["Unexpected 3","Risks","Alignment 2"],29:["Contagion 3","Commitment","Industry 2"],30:["Contagion","Fates","Industry"],31:["Unexpected 2","Influence","Alpha"],32:["Maya 3","Conservation","Limitation 2"],33:["Four Ways 2","Retreat","Refinement"],34:["Sleeping Phoenix 4","Power","Duality 2"],35:["Consciousness 2","Experience","Separation"],36:["Eden","Crisis","Plane"],37:["Planning","Bargains","Migration"],38:["Tension 4","Opposition","Individualism 2"],39:["Tension 2","Provocation","Individualism"],40:["Planning 3","Denial","Migration 2"],41:["Unexpected 4","Fantasy","Alpha 2"],42:["Maya","Completion","Limitation"],43:["Explanation 4","Insight","Dedication 2"],44:["Four Ways 3","Alertness","Incarnation 2"],45:["Rulership 2","Possession","Confrontation"],46:["Vessel of Love 3","Serendipity","Healing 2"],47:["Rulership 3","Oppression","Informing 2"],48:["Tension 3","Depth","Endeavour 2"],49:["Explanation","Principles","Revolution"],50:["Laws 3","Values","Wishes 2"],51:["Penetration","Shock","Clarion"],52:["Service 2","Stillness","Demands"],53:["Penetration 2","Beginnings","Cycles"],54:["Penetration 4","Ambition","Cycles 2"],55:["Sleeping Phoenix","Moods","Spirit"],56:["Laws 2","Stimulation","Distraction"],57:["Penetration 3","Intuition","Clarion 2"],58:["Service 4","Vitality","Demands 2"],59:["Sleeping Phoenix 3","Strategy","Spirit 2"],60:["Laws 4","Limitation","Distraction 2"],61:["Maya 4","Thinking","Obscuration 2"],62:["Maya 2","Detail","Obscuration"],63:["Consciousness","Doubts","Dominion"],64:["Consciousness 3","Confusion","Dominion 2"]};
const CHANNEL_NAMES={"1-8":"Kanal der Inspiration","2-14":"Kanal des Schlagrhythmus (Hüter der Schlüssel)","3-60":"Kanal der Mutation","4-63":"Kanal der Logik","5-15":"Kanal des Rhythmus","6-59":"Kanal der Intimität (Fortpflanzung)","7-31":"Kanal des Alpha (der Führung)","9-52":"Kanal der Konzentration","10-20":"Kanal des Erwachens","10-34":"Kanal der Erforschung","10-57":"Kanal der perfektionierten Form","11-56":"Kanal der Neugier (Ideen)","12-22":"Kanal der Offenheit","13-33":"Kanal des Zeugen","16-48":"Kanal der Wellenlänge (Talent)","17-62":"Kanal der Akzeptanz (Organisation)","18-58":"Kanal der Wertung","19-49":"Kanal der Synthese (Empfindsamkeit)","20-34":"Kanal des Charisma","20-57":"Kanal der Gehirnwelle (Wachsamkeit)","21-45":"Kanal des Geldes","23-43":"Kanal der Strukturierung (Geniestreich)","24-61":"Kanal des Bewusstseins (Denker)","25-51":"Kanal der Initiation","26-44":"Kanal des Unternehmers","27-50":"Kanal der Bewahrung (Fürsorge)","28-38":"Kanal des Kampfes","29-46":"Kanal der Entdeckung (Hingabe)","30-41":"Kanal der Anerkennung (Traum)","32-54":"Kanal der Transformation","34-57":"Kanal der Macht","35-36":"Kanal der Vergänglichkeit (Wandel)","37-40":"Kanal der Gemeinschaft","39-55":"Kanal der Stimmungen (Emotion)","42-53":"Kanal der Reife (Zyklen)","47-64":"Kanal der Abstraktion"};

function localToUTC(y,mo,d,h,mi,tz){
  const dtf=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const wall=Date.UTC(y,mo-1,d,h,mi,0);
  const off=ms=>{const p=Object.fromEntries(dtf.formatToParts(new Date(ms)).filter(x=>x.type!=='literal').map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour===24?0:p.hour,p.minute,p.second)-ms;};
  let u=wall-off(wall); u=wall-off(u); return new Date(u);
}
function bodyLons(t){
  const A=_ASTRO, rot=A.Rotation_EQJ_ECT(t);
  const sun=A.SunPosition(t).elon;
  const o={Sonne:sun, Erde:(sun+180)%360, Mond:A.EclipticGeoMoon(t).lon};
  for(const b in SWE){const v=A.RotateVector(rot,A.GeoVector(SWE[b],t,true));o[b]=_deg(Math.atan2(v.y,v.x));}
  const st=A.GeoMoonState(t);
  const r=A.RotateVector(rot,{x:st.x,y:st.y,z:st.z,t:st.t});
  const vv=A.RotateVector(rot,{x:st.vx,y:st.vy,z:st.vz,t:st.t});
  const hx=r.y*vv.z-r.z*vv.y, hy=r.z*vv.x-r.x*vv.z;
  const nn=_deg(Math.atan2(hx,-hy));
  o.Nordknoten=nn; o.Suedknoten=(nn+180)%360;
  return o;
}
function designTime(t){
  const A=_ASTRO, sl=x=>A.SunPosition(x).elon;
  const target=((sl(t)-88)%360+360)%360; let dt=t.AddDays(-88);
  for(let i=0;i<40;i++){const diff=((sl(dt)-target+180)%360+360)%360-180; dt=dt.AddDays(-diff/0.9856); if(Math.abs(diff)<1e-7)break;}
  return dt;
}
function gateLine(lon){
  const x=((lon-OFFSET)%360+360)%360, idx=Math.floor(x/GATE_DEG);
  return {gate:GATE_ORDER[idx], line:Math.floor((x-idx*GATE_DEG)/LINE_DEG)+1};
}
function connected(c1,c2,edges){
  const adj={}; for(const [a,b] of edges){(adj[a]=adj[a]||new Set()).add(b);(adj[b]=adj[b]||new Set()).add(a);}
  if(!adj[c1]||!adj[c2])return false;
  const seen=new Set([c1]),st=[c1];
  while(st.length){const n=st.pop(); if(n===c2)return true; for(const m of adj[n]||[])if(!seen.has(m)){seen.add(m);st.push(m);}}
  return false;
}
function componentCount(centers,edges){
  if(centers.size===0)return 0;
  const adj={}; for(const [a,b] of edges){(adj[a]=adj[a]||new Set()).add(b);(adj[b]=adj[b]||new Set()).add(a);}
  const seen=new Set(); let comps=0;
  for(const c of centers){ if(seen.has(c))continue; comps++; const st=[c];
    while(st.length){const n=st.pop(); if(seen.has(n))continue; seen.add(n); for(const m of (adj[n]||[]))if(!seen.has(m))st.push(m);} }
  return comps;
}

function computeFull(date,time,tz,place,name){
  const [Y,Mo,D]=date.split('-').map(Number), [H,Mi]=time.split(':').map(Number);
  const A=_ASTRO;
  const utc=localToUTC(Y,Mo,D,H,Mi,tz);
  const t=A.MakeTime(utc), p=bodyLons(t), d=bodyLons(designTime(t));
  const pers={}, des={};
  for(const b of BODIES){pers[b]=gateLine(p[b]); des[b]=gateLine(d[b]);}
  const pset=new Set(BODIES.map(b=>pers[b].gate)), dset=new Set(BODIES.map(b=>des[b].gate));
  const gates=new Set([...pset,...dset]);
  const gate_source={};
  for(const g of gates){const ip=pset.has(g),id=dset.has(g);gate_source[g]=(ip&&id)?'both':(ip?'pers':'des');}

  const centers=new Set(),edges=[],chans=[];
  for(const [a,b] of CHANNELS) if(gates.has(a)&&gates.has(b)){
    centers.add(GATE_TO_CENTER[a]);centers.add(GATE_TO_CENTER[b]);
    edges.push([GATE_TO_CENTER[a],GATE_TO_CENTER[b]]);
    const lo=Math.min(a,b),hi=Math.max(a,b);
    chans.push({gates:[lo,hi],name:CHANNEL_NAMES[lo+'-'+hi]||('Kanal '+lo+'–'+hi)});
  }
  let type;
  if(centers.size===0)type='Reflektor';
  else{
    const motorThroat=centers.has('Kehle')&&[...MOTORS].some(m=>centers.has(m)&&connected('Kehle',m,edges));
    if(centers.has('Sakral'))type=motorThroat?'Manifestierender Generator':'Generator';
    else{const nsm=centers.has('Kehle')&&[...MOTORS].filter(m=>m!=='Sakral').some(m=>centers.has(m)&&connected('Kehle',m,edges));type=nsm?'Manifestor':'Projektor';}
  }
  let auth;
  if(centers.size===0)auth='Lunar (Reflektor)';
  else if(centers.has('Emotional'))auth='Emotional (Solarplexus)';
  else if(centers.has('Sakral'))auth='Sakral';
  else if(centers.has('Milz'))auth='Milz';
  else if(centers.has('Herz'))auth='Herz (Ego/Willenskraft)';
  else if(centers.has('G'))auth='Selbstprojiziert (G)';
  else auth='Mental / Umgebung (keine innere Autoritaet)';

  const profile=pers.Sonne.line+'/'+des.Sonne.line;
  const angleIdx=LEFT_ANGLE.has(profile)?2:(JUXTA.has(profile)?1:0);
  const angle=['Rechtswinkliges Kreuz','Juxtaposition-Kreuz','Linkswinkliges Kreuz'][angleIdx];
  const crossName=(ICROSS[pers.Sonne.gate]||[])[angleIdx]||'';
  const [strategy,not_self,signature]=TYPE_FULL[type];
  const utcStr=utc.toISOString().slice(0,16).replace('T',' ')+' UTC';

  return {
    name:(name||'').trim(), type, strategy, not_self, signature, authority:auth, profile,
    definition:DEFINITION_NAMES[componentCount(centers,edges)],
    incarnation_cross:{angle, name:crossName, gates:[pers.Sonne.gate,pers.Erde.gate,des.Sonne.gate,des.Erde.gate]},
    centers_defined:[...centers].sort(), centers_open:Object.keys(CENTERS_G).filter(c=>!centers.has(c)),
    channels:chans, gates_all:[...gates].sort((a,b)=>a-b), gate_source,
    planets_personality:BODIES.map(b=>({body:b,gate:pers[b].gate,line:pers[b].line})),
    planets_design:BODIES.map(b=>({body:b,gate:des[b].gate,line:des[b].line})),
    birth:{place:place||'',utc:utcStr,tz}
  };
}
  /* ---------- BODYGRAPH (Vektor-SVG, ohne Bilddatei) ---------- */
  const GATES={1:[420,605],2:[424,724],3:[424,908],4:[448,295],5:[394,825],6:[629,856],7:[399,626],8:[420,546],9:[451,908],10:[361,663],11:[440,336],12:[466,512],13:[445,628],14:[421,825],15:[397,699],16:[377,480],17:[402,336],18:[168,900],19:[464,995],20:[378,512],21:[562,678],22:[687,826],23:[422,462],24:[420,295],25:[482,665],26:[513,721],27:[379,897],28:[193,892],29:[449,825],30:[710,907],31:[393,546],32:[219,878],33:[448,546],34:[377,848],35:[467,485],36:[710,811],37:[663,838],38:[378,1018],39:[465,1025],40:[585,733],41:[466,1056],42:[397,908],43:[422,367],44:[222,831],45:[467,537],46:[448,699],47:[393,295],48:[164,792],49:[662,872],50:[276,853],51:[545,694],52:[452,975],53:[397,974],54:[378,989],55:[686,890],56:[449,462],57:[193,813],58:[378,1048],59:[466,894],60:[423,975],61:[421,219],62:[395,462],63:[448,219],64:[392,219]};
  const CSHAPE={Kopf:'M422,127 L360,234 L484,234 Z',Ajna:'M360,281 L482,281 L421,400 Z',Kehle:'rect:361,447,482,565',G:'M423,590 L500,664 L423,739 L346,664 Z',Herz:'M566,668 L484,739 L615,746 Z',Milz:'M310,855 L151,780 L151,930 Z',Sakral:'rect:359,804,484,924',Emotional:'M610,855 L724,791 L724,920 Z',Wurzel:'rect:357,956,486,1078'};
  function buildGraph(r, opts){
  opts = opts || {};
  const src=r.gate_source,
        HELL   = opts.hell   || '#c496e0',
        DUNKEL = opts.dunkel || '#6a4ca0',
        GREY   = opts.grey   || '#c8c8dc',
        INK    = opts.ink    || '#3a3550',
        BG     = opts.bg     || '#e1e2f6';
  const shape=(d,fill)=>{ if(d.startsWith('rect:')){const[x0,y0,x1,y1]=d.slice(5).split(',').map(Number);return `<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" rx="14" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;} return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; };
  const seg=(P,Q,col,w)=>`<line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  // Integrationskanal (10/20/34/57) wird als Stern gezeichnet, nicht als 6 Einzellinien -> hier ausschließen
  const INTG=new Set(['10-20','10-34','10-57','20-34','20-57','34-57']);
  const isIntg=(a,b)=>INTG.has(Math.min(a,b)+'-'+Math.max(a,b));
  const ROUTE={'35-36':[GATES[35],[482,GATES[35][1]],GATES[36]],'12-22':[GATES[12],[482,GATES[12][1]],GATES[22]],'21-45':[GATES[21],[482,GATES[45][1]],GATES[45]]};
  const ptsFor=(a,b)=>{const k=Math.min(a,b)+'-'+Math.max(a,b);if(ROUTE[k]){const p=ROUTE[k].map(z=>z.slice());if(a>b)p.reverse();return p;}return [GATES[a]&&GATES[a].slice(),GATES[b]&&GATES[b].slice()];};
  const plen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L;};
  const subp=(p,from,to)=>{const out=[];let d=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d0=d,d1=d+l;if(d1>=from&&d0<=to){const ta=Math.max(0,(from-d0)/l),tb=Math.min(1,(to-d0)/l);const pa=[a[0]+(b[0]-a[0])*ta,a[1]+(b[1]-a[1])*ta],pb=[a[0]+(b[0]-a[0])*tb,a[1]+(b[1]-a[1])*tb];if(!out.length)out.push(pa);out.push(pb);}d=d1;}return out;};
  const drawP=(p,col,w)=>{ if(!p||p.length<2) return ''; return '<polyline points="'+p.map(z=>z[0]+','+z[1]).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'; };
  const drawBoth=p=>{let o='';for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,px=-dy/l*2.7,py=dx/l*2.7;o+=seg([a[0]+px,a[1]+py],[b[0]+px,b[1]+py],HELL,4.6)+seg([a[0]-px,a[1]-py],[b[0]-px,b[1]-py],DUNKEL,4.6);}return o;};
  const colP=(p,sc)=>sc==='both'?drawBoth(p):drawP(p,sc==='des'?HELL:DUNKEL,8);
  let s='<svg class="bg" viewBox="0 0 848 1200" xmlns="http://www.w3.org/2000/svg">';
  s+='<rect x="0" y="0" width="848" height="1200" fill="'+BG+'" rx="20"/>';
  // 1) Kanäle: graue Grundlinie, dann aktive Hälften farbig (Integrationskanal separat)
  for(const ch of CHANNELS){if(isIntg(ch[0],ch[1]))continue;const p=ptsFor(ch[0],ch[1]);if(p[0]&&p[p.length-1])s+=drawP(p,GREY,8);}
  for(const ch of CHANNELS){const a=ch[0],b=ch[1];if(isIntg(a,b)||!GATES[a]||!GATES[b]||(!src[a]&&!src[b]))continue;const p=ptsFor(a,b),L=plen(p);
    if(src[a])s+=colP(subp(p,0,L/2),src[a]);
    if(src[b])s+=colP(subp(p,L/2,L),src[b]);}
  // Integrationskanal: Linie 20-57, 10 dockt in der Mitte (M) an, 34 weiter unten (M34=Mitte zw. M und 57) -> flacherer Stummel
  {const M=[(GATES[20][0]+GATES[57][0])/2,(GATES[20][1]+GATES[57][1])/2];const sp=[10,20,34,57];
    const M34=[(M[0]+GATES[57][0])/2,(M[1]+GATES[57][1])/2];
    const pathFor=g=>g===34?[GATES[34],M34,M]:[GATES[g],M];
    for(const g of sp)s+=drawP(pathFor(g),GREY,8);
    for(const g of sp)if(src[g])s+=colP(pathFor(g),src[g]);}
  // 2) Center-Formen (definiert gefüllt, sonst weiß) ÜBER den Kanälen
  // Bewusst/Unbewusst pro Zentrum: DUNKEL nur, wenn ein komplett bewusster Kanal (beide Tore Personality) das Zentrum definiert - sonst HELL (Definition nur ueber unbewusste/gemischte Kanaele, wie 64keys)
  const isP=g=>src[g]==='pers'||src[g]==='both';
  const consc={};
  for(const [a,b] of CHANNELS) if(src[a]&&src[b]&&isP(a)&&isP(b)){consc[GATE_TO_CENTER[a]]=true;consc[GATE_TO_CENTER[b]]=true;}
  for(const name in CSHAPE){const def=r.centers_defined.includes(name);
    const fill=def?(consc[name]?DUNKEL:HELL):'#ffffff';s+=shape(CSHAPE[name],fill);}
  // 3) Tor-Kreise + Zahlen ganz oben
  for(const g in GATES){const p=GATES[g];s+=`<circle cx="${p[0]}" cy="${p[1]}" r="12.5" fill="#fff" stroke="#b9a8d6" stroke-width="1.5"/><text x="${p[0]}" y="${p[1]+0.5}" font-family="Arial,Helvetica,sans-serif" font-size="12.5" font-weight="600" fill="#3a3550" text-anchor="middle" dominant-baseline="central">${g}<\/text>`;}
  return s+'<\/svg>';
}

  /* ---------- ORTSSUCHE (offline, ohne Internet) ----------
     Nutzt die mitgelieferte Datei hd-cities.js (Liste mit Zeitzonen).
     Kein OpenStreetMap, kein externer Aufruf, kein Limit.
     Im Browser einbinden:  <script src="hd-cities.js"><\/script>
     Hinweis: Der Geburtsort bestimmt im Chart NUR die Zeitzone. Wird ein sehr
     kleiner Ort nicht gefunden, einfach den naechstgroesseren Ort waehlen –
     das Ergebnis ist identisch, solange die Zeitzone dieselbe ist.
  */
  function _cities() {
    var C = (typeof HD_CITIES !== "undefined") ? HD_CITIES
          : (typeof window !== "undefined" && window.HD_CITIES) ? window.HD_CITIES : null;
    if (!C) throw new Error("hd-cities.js ist nicht geladen. Bitte die Ortsliste einbinden (siehe Kopf der Datei).");
    return C;
  }

  // Ortssuche (offline): liefert [{label, tz, name, country}], grosse Orte zuerst
  function searchPlaces(query, limit) {
    limit = limit || 6;
    var q = (query || "").trim().toLowerCase();
    if (!q) return [];
    var C = _cities(), exact = [], starts = [], contains = [];
    for (var i = 0; i < C.length; i++) {
      var row = C[i], name = row[0], cc = row[1], tz = row[2], al = row[3] || [];
      var names = [name]; for (var k = 0; k < al.length; k++) names.push(al[k]);
      var rank = 0; // 1=exakt, 2=beginnt mit, 3=enthaelt
      for (var j = 0; j < names.length; j++) {
        var nl = names[j].toLowerCase();
        if (nl === q) { rank = 1; break; }
        var p = nl.indexOf(q);
        if (p === 0 && rank !== 1) rank = 2;
        else if (p > 0 && rank === 0 && nl.charAt(p-1) === " ") rank = 3; // nur an Wortgrenze
      }
      if (rank === 1) exact.push({ label: name + " (" + cc + ")", tz: tz, name: name, country: cc });
      else if (rank === 2) starts.push({ label: name + " (" + cc + ")", tz: tz, name: name, country: cc });
      else if (rank === 3) contains.push({ label: name + " (" + cc + ")", tz: tz, name: name, country: cc });
    }
    return exact.concat(starts, contains).slice(0, limit);
  }

  // Komplett-Aufruf: Ortsname rein, fertiges Chart raus (Zeitzone kommt aus der Liste)
  function computeFromPlace(date, time, placeQuery, name) {
    var hits = searchPlaces(placeQuery, 1);
    if (!hits.length) throw new Error("Ort nicht gefunden: " + placeQuery + ". Bitte den naechstgroesseren Ort waehlen.");
    return computeFull(date, time, hits[0].tz, hits[0].label, name);
  }

  if (!_ASTRO) {
    var _orig = computeFull;
    computeFull = function () {
      if (!_ASTRO) _ASTRO = (typeof window !== "undefined" && window.Astronomy) ? window.Astronomy
                          : (typeof Astronomy !== "undefined" ? Astronomy : null);
      if (!_ASTRO) throw new Error("astronomy-engine ist nicht geladen. Bitte die Bibliothek einbinden (siehe Kopf der Datei).");
      return _orig.apply(null, arguments);
    };
  }

  return { compute: computeFull, computeFromPlace: computeFromPlace, searchPlaces: searchPlaces, bodygraphSVG: buildGraph, bodyLons: bodyLons, gateLine: gateLine, localToUTC: localToUTC, channelNames: CHANNEL_NAMES, centerGates: CENTERS_G, version: "2.0" };
}));
