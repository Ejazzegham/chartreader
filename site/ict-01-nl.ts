// Dutch translation of ICT Lesson 1 (ict-lesson-01.ts). Same shape as the English lesson, string for string.
import { WARN_TX } from './ict-shared-tx';

export const ICT01_NL = {
  intro: 'ICT staat voor Inner Circle Trader. Het is de lesnaam van Michael J. Huddleston, wiens manier om koersgrafieken te lezen tegenwoordig door veel particuliere handelaren over de hele wereld wordt bestudeerd. Deze eerste les is de kaart van de hele cursus. Je leert wat ICT is en wat het niet is, waarom de koers vaak naar bepaalde plekken wordt getrokken, de twee grote ideeën achter alles (liquiditeit en onbalans), de vijf vragen die je voor elke trade stelt en één compleet uitgewerkt voorbeeld met cijfers. Lees rustig, want elke volgende les bouwt op deze pagina’s voort.',
  sections: [
    {
      h: 'Wat ICT is',
      p: [
        'ICT is een discretionaire price-action-methode. Discretionair betekent dat je zelf beslist door de grafiek te lezen, en niet een indicator volgt die koop- en verkooppijlen tekent. Je kijkt naar toppen en bodems, candles, het tijdstip van de dag en de plekken waar andere handelaren waarschijnlijk hun orders hebben achtergelaten.',
        'ICT is nauw verwant aan Smart Money Concepts (SMC) en veel woorden overlappen. Maak je geen zorgen over de namen. Verschillende leraren gebruiken verschillende namen voor hetzelfde idee, en de namen zijn veel minder belangrijk dan de logica erachter. Als je begrijpt waarom een patroon ertoe zou moeten doen, herken je het onder elke naam.',
        'ICT is ook een taal om grafieken te beschrijven, geen handelssysteem met vaste regels. Twee zorgvuldige handelaren kunnen dezelfde grafiek anders markeren. De gewoonte die deze cursus opbouwt is dus niet “zoek het patroon”. Het is “stel elke keer dezelfde vragen, in dezelfde volgorde”.',
      ],
    },
    {
      h: 'Hoe een markt orders koppelt',
      p: [
        'Om ICT te begrijpen heb je één eenvoudig feit nodig. Elke koop heeft aan de andere kant een verkoop tegen dezelfde prijs nodig. Als jij op koop klikt, verkoopt iemand anders aan jou. Als jij op verkoop klikt, koopt iemand van jou. De koers beweegt wanneer één kant geen orders meer heeft op het huidige niveau, zodat de volgende transactie voor de andere kant tegen een betere prijs plaatsvindt.',
        'Voor een kleine handelaar maakt dit nauwelijks uit, want een paar lots worden direct gevuld. Voor een bank of fonds dat een heel grote hoeveelheid wil kopen maakt het veel uit. Als zo’n partij alles in één keer verstuurt, zijn er op de huidige prijs niet genoeg verkopers. Het eigen kopen duwt de koers omhoog, en elk volgend deel van de order wordt tegen een slechtere prijs gevuld dan het vorige. Grote handelaren zoeken daarom momenten en plekken waar veel verkopers beschikbaar zijn. Dat is het uitgangspunt van het hele ICT-model.',
        'Houd in gedachten dat dit een model van gedrag is. Niemand buiten de markt kan zien wie achter een bepaalde candle zit. We gebruiken het model omdat het zinvolle plekken aanwijst om op de grafiek te bekijken, niet omdat het voor één enkele trade bewezen is.',
      ],
    },
    {
      h: 'Eerste groot idee: liquiditeit',
      p: [
        'Denk na over waar gewone handelaren hun orders plaatsen. Wie bij een swing low heeft gekocht, zet de stoploss meestal net onder die bodem. Wie bij een swing high heeft verkocht, zet de stop net erboven. Een breakout-handelaar plaatst een koop-order net boven een weerstandsniveau en een verkoop-order net onder een steunniveau.',
        'Een stoploss is gewoon een order die afgaat zodra de koers dat niveau bereikt. De stop van een koper is een verkooporder en de stop van een verkoper is een koop-order. Net boven een duidelijke top ligt dus een stapel koop-orders, en net onder een duidelijke bodem een stapel verkooporders. ICT noemt deze stapels liquiditeit en verdeelt ze in twee soorten.',
      ],
      list: [
        'Buy-side liquiditeit: koop-orders boven oude toppen en gelijke toppen. Het zijn de stops van verkopers plus de instappers van breakout-kopers.',
        'Sell-side liquiditeit: verkooporders onder oude bodems en gelijke bodems. Het zijn de stops van kopers plus de instappers van breakout-verkopers.',
      ],
      parts: [
        { p: ['Een grote handelaar die een grote positie wil verkopen heeft kopers nodig, en de stapel koop-orders boven een oude top is precies dat. Daarom wordt de koers vaak door de top omhoog getrokken, worden de orders gevuld en keert de koers daarna om en daalt. Deze beweging heet een liquiditeitssweep. Het kenmerk van een sweep is dat de koers de top of bodem doorbreekt maar daar niet kan blijven. Hij sluit terug binnen de oude range.'] },
        { img: { alt: 'Grafiek met liquiditeit, orderblock en fair value gap in volgorde', caption: 'Lees van links naar rechts: sweep van de bodem, rally met een gap, op weg naar de volgende pool met stops.' } },
        { callout: { title: 'Sweep of breakout?', text: 'Bij een breakout gaat de koers door een niveau en blijft daar. Bij een sweep gaat hij erdoor, verzamelt de orders en komt binnen een paar candles terug. Op het moment dat de koers het niveau passeert, kun je niet weten welke van de twee het is. Dat weet je pas achteraf, en daarom wacht ICT op bevestiging (les 3 en 9).' } },
      ],
    },
    {
      h: 'Tweede groot idee: onbalans',
      p: [
        'Soms beweegt de koers zo snel in één richting dat de andere kant nauwelijks handelt. De grafiek houdt dan een dun gebied over waar weinig orders zijn gekoppeld. ICT noemt dit een onbalans. De eenvoudigste vorm is de fair value gap, de ruimte tussen candle één en candle drie van een snelle beweging van drie candles (les 5).',
        'Het idee is dat de koers vaak terugkomt om in dat dunne gebied te handelen voordat hij verdergaat. Dat geeft je een plek om een instap te plannen met een duidelijke stop. Orderblocks (les 4) zijn een verwant spoor: de laatste tegengestelde candle vóór een sterke beweging, waar mogelijk grote orders zijn geplaatst.',
        'Een korte manier om beide ideeën te onthouden: liquiditeit vertelt waar de koers naartoe kan gaan, en onbalans vertelt waar de koers naar terug kan komen. Samen geven ze je een doel en een instap.',
      ],
    },
    {
      h: 'Eén beweging van begin tot eind',
      p: [
        'Hier is één gesimuleerd voorbeeld op een EUR/USD-grafiek van één uur. De cijfers zijn verzonnen om de volgorde te laten zien. Het is geen echte trade.',
      ],
      list: [
        'Bias: de dagelijkse grafiek maakt hogere toppen en hogere bodems, dus je zoekt alleen koopsetups.',
        'Liquiditeit: tijdens de Aziatische sessie maakt de koers twee gelijke bodems rond 1.0840. Sell-stops staan er net onder.',
        'Tijd: bij de opening van Londen zakt de koers naar 1.0829, 11 pips onder de gelijke bodems, en sluit binnen twee candles weer boven 1.0840. Dit is de sweep.',
        'Shift: een sterke candle sluit daarna boven de laatste lagere top op 1.0851. De structuur is omhoog gedraaid.',
        'Onbalans: die candle laat een fair value gap achter van 1.0846 tot 1.0852, omdat de top van candle één 1.0846 is en de bodem van candle drie 1.0852.',
        'Instap: de koers trekt terug en je koopt op 1.0848, binnen de gap.',
        'Stop: 1.0826, drie pips onder de bodem van de sweep. Het risico is 22 pips.',
        'Doel: 1.0904, de top van de vorige dag, 56 pips verderop. De winst is ongeveer 2,5 keer het risico.',
      ],
      parts: [
        { p: [
          'Merk op wat de stop doet. Als de koers terugvalt onder de bodem van de sweep, was het idee fout en accepteer je een klein verlies. Je schuift de stop niet weg in de hoop op herstel.',
          'Bepaal nu de grootte van de trade. Stel dat het account 5.000 dollar is en je 1 procent riskeert, dus je kunt maximaal 50 dollar verliezen. Met een stop van 22 pips is dat ongeveer 2,27 dollar per pip, ofwel ongeveer 0,23 standaardlot, want één pip op een standaardlot is ongeveer 10 dollar. Les 11 behandelt de positiegrootte volledig.',
        ] },
        { h3: 'En als het mislukt?', p: ['Hetzelfde beeld kan ook mislukken. De koers kan terugkomen, je order vullen en daarna door de stop vallen. Bij een winst van 2,5 keer het risico wint een handelaar die 4 van de 10 trades wint 10 eenheden op de winnaars en verliest 6 op de verliezers, een saldo van plus 4. Dat is vóór kosten, en het veronderstelt dat elke winnaar echt het hele doel haalt, wat in de echte handel vaak niet lukt. Daarom is risico een hele les en geen bijzaak.'] },
        { callout: { title: 'Vijf hulpmiddelen, één beeld', text: 'Deze setup gebruikte bias, liquiditeit, tijd, shift en onbalans samen. Haal er één weg en het beeld wordt zwakker. Zonder sweep is er geen reden om een omkeer te verwachten. Zonder shift koop je misschien in een dalende markt. Zonder gap heb je geen duidelijke instap. De volgende lessen leren elk hulpmiddel apart.' } },
      ],
    },
    {
      h: 'De vijf vragen',
      p: ['Elke les in deze cursus voegt één hulpmiddel toe, en die hulpmiddelen vormen samen vijf vragen. Stel ze in volgorde en sla de trade over als één antwoord onduidelijk is.'],
      list: [
        'Bias: welke kant gaat de hogere tijdframe op? Kijk eerst naar de dagelijkse of vier-uurs grafiek en handel in het begin alleen in die richting.',
        'Liquiditeit: waar staan de stops boven en onder de koers? Markeer de duidelijke toppen en bodems, en de gelijke.',
        'Tijd: zitten we in een killzone, een drukke periode van de dag? De openingen van Londen en New York zorgen voor het meeste beweging (les 7).',
        'Shift: is de structuur na een sweep de andere kant op gebroken? Dit is je bevestiging (les 2 en 9).',
        'Instap: is er een gap of block om in te stappen, met een duidelijke stop en een doel van minstens twee keer het risico? (Les 4, 5, 6 en 10).',
      ],
      parts: [
        { img: { alt: 'Stappenplan van vijf stappen voor een ICT-trade: bias, liquiditeit, tijd, shift, instap', caption: 'De vijf vragen. Eén “nee” betekent geen trade.' } },
        { p: ['Eén duidelijk “nee” betekent geen trade. Buiten blijven is ook een beslissing, en voor een beginner bevatten de meeste dagen geen goede setup.'] },
      ],
    },
    {
      h: 'Jouw kaart van de 12 lessen',
      list: [
        'Les 1: wat ICT is, liquiditeit, onbalans en de vijf vragen.',
        'Les 2: marktstructuur, de trend lezen uit toppen en bodems.',
        'Les 3: liquiditeit in detail, gelijke toppen en bodems en stop hunts.',
        'Les 4: orderblocks, waar grote orders kunnen liggen.',
        'Les 5: fair value gaps en hoe de koers reageert bij terugkeer.',
        'Les 6: premium, discount en de optimale instapzone.',
        'Les 7: killzones en sessies, wanneer je kijkt en wanneer je wegblijft.',
        'Les 8: de kracht van drie en de dagelijkse bias.',
        'Les 9: marktstructuurshift, de bevestigingsstap.',
        'Les 10: alles samen in één instapmodel.',
        'Les 11: risicobeheer en positiegrootte.',
        'Les 12: het logboek, en de fouten die het meest kosten.',
      ],
    },
    {
      h: 'Woorden die je tegenkomt',
      list: [
        'Swing high en swing low: een keerpunt waar de koers een top of bodem maakte en daarna wegbewoog.',
        'Liquiditeit: wachtende orders, vooral stoplosses en breakout-orders, boven toppen en onder bodems.',
        'Sweep: een snelle beweging door een top of bodem die de orders pakt en dan terugkeert.',
        'Onbalans: een snelle beweging die een dun gebied achterlaat waar weinig orders zijn gekoppeld.',
        'Fair value gap: de ruimte tussen candle één en candle drie van een snelle beweging van drie candles.',
        'Orderblock: de laatste tegengestelde candle vóór een sterke beweging.',
        'Killzone: een tijdvenster van de dag waarin de markt meestal druk is.',
        'Marktstructuurshift: een structuurbreuk na een sweep die laat zien dat de richting mogelijk is veranderd.',
        'Premium en discount: de bovenste en onderste helft van een koersrange.',
        'Pip: de kleinste gebruikelijke koersstap in forex. Voor EUR/USD is dat 0.0001.',
      ],
    },
    {
      h: 'Wat ICT niet is',
      p: [
        'ICT is geen gegarandeerd systeem en ook geen sluiproute naar winst. Twee handelaren kunnen dezelfde grafiek anders markeren, en een perfect ogende setup kan toch verliezen. De methode geeft je een gestructureerde manier om trades te vinden en, belangrijker nog, om te beslissen wanneer je buiten blijft.',
        'Wees voorzichtig met voorbeelden op sociale media. Mensen laten hun winnaars zien en zelden hun verliezers. Beoordeel de methode alleen op je eigen gegevens.',
        'De eigen back-testaudit van PoiReader, op de ICT- en SMC-regels met echte forex- en cryptodata, kon geen voordeel (edge) bevestigen dat de handelskosten verslaat. Zie ICT als een manier om je denken te ordenen en discipline op te bouwen, en laat de gegevens van je eigen demorekening zien of het voor jou werkt.',
      ],
    },
    {
      h: 'Veelgemaakte beginnersfouten',
      list: [
        'Elke top en bodem als liquiditeit markeren tot de grafiek vol lijnen staat. Alleen de duidelijke tellen.',
        'Meteen de sweep handelen, zonder op de shift te wachten.',
        'Ergens in het niemandsland instappen omdat “er een gap is”. Een gap heeft een reden en een stop nodig.',
        'Een piepkleine stop gebruiken met een enorme positiegrootte.',
        'Veel nieuwe woorden leren en ze nooit op grafieken testen.',
        'Schermafbeeldingen van winnaars van sociale media nadoen.',
        'Het tijdstip van de dag negeren en in rustige uren handelen.',
      ],
    },
    {
      h: 'Zo bestudeer je deze cursus',
      list: [
        'Lees één les tegelijk en haast je niet. Eén les per twee of drie dagen is een goed tempo.',
        'Zoek het idee na elke les op minstens tien voorbeelden uit het verleden op een echte grafiek, ook voorbeelden die mislukten.',
        'Maak van elk voorbeeld een schermafbeelding en schrijf één zin: wat je zag en wat er daarna gebeurde.',
        'Houd een schrift bij met de nieuwe woorden in je eigen taal en je eigen zinnen.',
        'Gebruik een demorekening tot je resultaten stabiel zijn over minstens 50 trades.',
      ],
      parts: [{ callout: WARN_TX.nl }],
    },
    {
      h: 'Oefenopdracht',
      p: ['Open in PoiReader een uurgrafiek van een willekeurig forexpaar en doe deze vijf taken. Maak je geen zorgen als sommige nu moeilijk zijn. Je herhaalt deze oefening na elke les met betere hulpmiddelen.'],
      list: [
        'Markeer de laatste drie swing highs en de laatste drie swing lows.',
        'Markeer twee toppen of bodems die op bijna dezelfde prijs liggen.',
        'Zoek één plek waar de koers een top of bodem sweepte en weer binnen kwam.',
        'Zoek één snelle beweging die een gap achterliet tussen candle één en candle drie.',
        'Schrijf de vijf vragen op en beantwoord ze voor de meest recente beweging op de grafiek.',
      ],
    },
    {
      h: 'Snelle controle',
      p: ['Probeer elke vraag in je eigen woorden te beantwoorden voordat je het antwoord leest.'],
      list: [
        'Wat is liquiditeit in ICT? Wachtende orders, vooral stoplosses en breakout-orders, boven toppen en onder bodems.',
        'Waarin verschilt een sweep van een breakout? Bij een sweep pakt de koers de orders en komt terug binnen de range. Bij een breakout blijft hij voorbij het niveau.',
        'Wat is een fair value gap? Een dun gebied tussen candle één en candle drie van een snelle beweging, waar weinig orders zijn gekoppeld.',
        'Welke van de vijf vragen komt eerst? Bias, de richting van de hogere tijdframe.',
        'Wat doe je als één antwoord onduidelijk is? Sla de trade over.',
      ],
    },
  ],
  takeaways: [
    'ICT is een manier om koers te lezen, geen garantie op winst.',
    'Stops verzamelen zich boven toppen en onder bodems. Dat is liquiditeit, en de koers wordt er vaak naartoe getrokken.',
    'Snelle bewegingen laten gaps en blocks achter die de koers opnieuw kan bezoeken. Dat is onbalans.',
    'Een sweep pakt de orders en keert terug. Een breakout blijft. Wacht op bevestiging voordat je beslist wat je ziet.',
    'Stel de vijf vragen in volgorde en sla de trade over als één antwoord onduidelijk is.',
    'Bepaal de stop en de positiegrootte voordat je instapt, en test alles eerst op een demorekening.',
  ],
};
