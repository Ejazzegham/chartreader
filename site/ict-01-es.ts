// Spanish translation of ICT Lesson 1 (ict-lesson-01.ts). Same shape as the English lesson, string for string.
import { WARN_TX } from './ict-shared-tx';

export const ICT01_ES = {
  intro: 'ICT significa Inner Circle Trader. Es el nombre docente de Michael J. Huddleston, cuya forma de leer los gráficos de precio estudian hoy muchos traders minoristas de todo el mundo. Esta primera lección es el mapa de todo el curso. Aprenderás qué es ICT y qué no es, por qué el precio suele ser atraído hacia ciertos lugares, las dos grandes ideas detrás de todo (la liquidez y el desequilibrio), las cinco preguntas que haces antes de cada operación y un ejemplo completo resuelto con números. Léela despacio, porque cada lección posterior se apoya en estas páginas.',
  sections: [
    {
      h: 'Qué es ICT',
      p: [
        'ICT es un método discrecional de acción del precio. Discrecional significa que decides leyendo tú mismo el gráfico, no siguiendo un indicador que dibuja flechas de compra y venta. Observas máximos y mínimos, velas, la hora del día y los lugares donde otros traders probablemente dejaron sus órdenes.',
        'ICT está muy relacionado con los Smart Money Concepts (SMC) y muchas palabras coinciden. No te preocupes por las etiquetas. Distintos profesores usan nombres diferentes para la misma idea, y los nombres importan mucho menos que la lógica que hay detrás. Si entiendes por qué un patrón debería importar, podrás reconocerlo con cualquier nombre.',
        'ICT es también un lenguaje para describir gráficos, no un sistema de trading con reglas fijas. Dos traders cuidadosos pueden marcar el mismo gráfico de forma distinta. Por eso el hábito que construye este curso no es “busca el patrón”, sino “haz las mismas preguntas, en el mismo orden, cada vez”.',
      ],
    },
    {
      h: 'Cómo casa órdenes un mercado',
      p: [
        'Para entender ICT necesitas un hecho sencillo. Cada compra necesita una venta al otro lado al mismo precio. Cuando pulsas comprar, alguien te está vendiendo. Cuando pulsas vender, alguien te está comprando. El precio se mueve cuando a uno de los lados se le acaban las órdenes en el nivel actual, de modo que la siguiente operación se cierra a un precio mejor para el otro lado.',
        'Para un trader pequeño esto apenas importa, porque unos pocos lotes se ejecutan al instante. Para un banco o un fondo que quiere comprar una cantidad enorme, importa mucho. Si lo envía todo de golpe, no hay suficientes vendedores al precio actual. Su propia compra empuja el precio hacia arriba y cada parte siguiente de la orden se ejecuta a un precio peor que la anterior. Por eso los grandes operadores buscan momentos y lugares donde haya muchos vendedores disponibles. Ese es el punto de partida de todo el modelo ICT.',
        'Ten presente que esto es un modelo de comportamiento. Nadie fuera del mercado puede ver quién está detrás de una vela concreta. Usamos el modelo porque señala lugares razonables donde mirar en el gráfico, no porque esté demostrado en una operación concreta.',
      ],
    },
    {
      h: 'Primera gran idea: la liquidez',
      p: [
        'Piensa en dónde ponen sus órdenes los traders corrientes. Quien compró cerca de un mínimo de oscilación suele colocar el stop loss justo debajo de ese mínimo. Quien vendió cerca de un máximo de oscilación coloca el stop justo encima. Un trader de rupturas pone una orden de compra justo encima de una resistencia y una orden de venta justo debajo de un soporte.',
        'Un stop loss es simplemente una orden que se activa cuando el precio llega a ese nivel. El stop de un comprador es una orden de venta, y el stop de un vendedor es una orden de compra. Así que justo encima de un máximo evidente hay un montón de órdenes de compra, y justo debajo de un mínimo evidente hay un montón de órdenes de venta. ICT llama liquidez a esos montones y los separa en dos tipos.',
      ],
      list: [
        'Liquidez del lado comprador: órdenes de compra situadas sobre máximos antiguos y máximos iguales. Son los stops de los vendedores más las entradas de los compradores de ruptura.',
        'Liquidez del lado vendedor: órdenes de venta situadas bajo mínimos antiguos y mínimos iguales. Son los stops de los compradores más las entradas de los vendedores de ruptura.',
      ],
      parts: [
        { p: ['Un gran operador que quiere vender una posición enorme necesita compradores, y el montón de órdenes de compra sobre un máximo antiguo es justo eso. Por eso el precio suele ser atraído hacia arriba a través del máximo, las órdenes se ejecutan y después el precio gira y cae. Este movimiento se llama barrido de liquidez (sweep). La señal de un barrido es que el precio rompe el máximo o el mínimo pero no puede mantenerse allí. Cierra de vuelta dentro del rango anterior.'] },
        { img: { alt: 'Gráfico con liquidez, order block y fair value gap en secuencia', caption: 'Léelo de izquierda a derecha: barrido del mínimo, rally con un gap y camino hacia el siguiente grupo de stops.' } },
        { callout: { title: '¿Barrido o ruptura?', text: 'En una ruptura el precio atraviesa un nivel y se queda allí. En un barrido lo atraviesa, recoge las órdenes y vuelve en pocas velas. En el momento en que el precio cruza el nivel no puedes saber cuál de los dos es. Solo lo sabes después, y por eso ICT espera confirmación (lecciones 3 y 9).' } },
      ],
    },
    {
      h: 'Segunda gran idea: el desequilibrio',
      p: [
        'A veces el precio se mueve tan rápido en una dirección que el otro lado apenas opera. El gráfico queda con una zona fina donde se cruzaron pocas órdenes. ICT lo llama desequilibrio. Su forma más simple es el fair value gap, el espacio entre la vela uno y la vela tres de un movimiento rápido de tres velas (lección 5).',
        'La idea es que el precio suele volver a operar en esa zona fina antes de continuar. Eso te da un lugar para planear una entrada con un stop claro. Los order blocks (lección 4) son una huella relacionada: la última vela contraria antes de un movimiento fuerte, donde pudieron colocarse órdenes grandes.',
        'Una forma breve de recordar ambas ideas: la liquidez te dice adónde puede ir el precio, y el desequilibrio te dice adónde puede volver el precio. Juntas te dan un objetivo y una entrada.',
      ],
    },
    {
      h: 'Un movimiento de principio a fin',
      p: [
        'Aquí tienes un ejemplo simulado en un gráfico de una hora de EUR/USD. Los números son inventados para mostrar la secuencia. No es una operación real.',
      ],
      list: [
        'Sesgo: el gráfico diario viene haciendo máximos más altos y mínimos más altos, así que buscas solo compras.',
        'Liquidez: durante la sesión asiática el precio hace dos mínimos iguales cerca de 1.0840. Los stops de venta están justo debajo.',
        'Hora: en la apertura de Londres el precio baja a 1.0829, 11 pips por debajo de los mínimos iguales, y luego cierra de nuevo por encima de 1.0840 en dos velas. Este es el barrido.',
        'Cambio: una vela fuerte cierra después por encima del último máximo más bajo, en 1.0851. La estructura ha girado al alza.',
        'Desequilibrio: esa vela deja un fair value gap de 1.0846 a 1.0852, porque el máximo de la vela uno es 1.0846 y el mínimo de la vela tres es 1.0852.',
        'Entrada: el precio retrocede y compras en 1.0848, dentro del gap.',
        'Stop: 1.0826, tres pips por debajo del mínimo del barrido. El riesgo es de 22 pips.',
        'Objetivo: 1.0904, el máximo del día anterior, a 56 pips. La ganancia es unas 2,5 veces el riesgo.',
      ],
      parts: [
        { p: [
          'Fíjate en lo que hace el stop. Si el precio vuelve a caer por debajo del mínimo del barrido, la idea era incorrecta y aceptas una pérdida pequeña. No alejas el stop con la esperanza de que se recupere.',
          'Ahora calcula el tamaño de la operación. Supón que la cuenta es de 5.000 dólares y arriesgas el 1 por ciento, así que lo máximo que puedes perder son 50 dólares. Con un stop de 22 pips son unos 2,27 dólares por pip, es decir, aproximadamente 0,23 de lote estándar, porque un pip en un lote estándar vale unos 10 dólares. La lección 11 explica el tamaño de la posición por completo.',
        ] },
        { h3: '¿Y si falla?', p: ['La misma imagen también puede fallar. El precio puede volver, ejecutar tu orden y luego caer a través del stop. Con una ganancia de 2,5 veces el riesgo, un trader que gana 4 de cada 10 operaciones gana 10 unidades con las ganadoras y pierde 6 con las perdedoras, un neto de más 4. Eso es antes de costes, y supone que cada ganadora llega de verdad al objetivo completo, algo que el trading real a menudo no permite. Por eso el riesgo es una lección entera y no una ocurrencia tardía.'] },
        { callout: { title: 'Cinco herramientas, una imagen', text: 'Esta configuración usó sesgo, liquidez, hora, cambio y desequilibrio juntos. Quita una y la imagen se debilita. Sin barrido no hay motivo para esperar un giro. Sin cambio puedes estar comprando en un mercado que cae. Sin gap no tienes una entrada clara. Las lecciones siguientes enseñan cada herramienta por separado.' } },
      ],
    },
    {
      h: 'Las cinco preguntas',
      p: ['Cada lección de este curso añade una herramienta, y las herramientas se unen en cinco preguntas. Hazlas en orden y omite la operación si alguna respuesta no está clara.'],
      list: [
        'Sesgo: ¿hacia dónde va el marco temporal superior? Mira primero el gráfico diario o el de cuatro horas y, al principio, opera solo en esa dirección.',
        'Liquidez: ¿dónde están los stops por encima y por debajo del precio? Marca los máximos y mínimos evidentes, y los iguales.',
        'Hora: ¿estamos dentro de una killzone, una franja activa del día? Las aperturas de Londres y Nueva York producen la mayor parte del movimiento (lección 7).',
        'Cambio: tras un barrido, ¿rompió la estructura en la dirección contraria? Esta es tu confirmación (lecciones 2 y 9).',
        'Entrada: ¿hay un gap o un bloque para entrar, con un stop claro y un objetivo de al menos el doble del riesgo? (Lecciones 4, 5, 6 y 10).',
      ],
      parts: [
        { img: { alt: 'Mapa de cinco pasos de una operación ICT: sesgo, liquidez, hora, cambio, entrada', caption: 'Las cinco preguntas. Un “no” significa que no hay operación.' } },
        { p: ['Un solo “no” claro significa que no hay operación. Quedarse fuera también es una decisión, y para un principiante la mayoría de los días no contienen ninguna buena configuración.'] },
      ],
    },
    {
      h: 'Tu mapa de las 12 lecciones',
      list: [
        'Lección 1: qué es ICT, liquidez, desequilibrio y las cinco preguntas.',
        'Lección 2: estructura de mercado, leer la tendencia a partir de máximos y mínimos.',
        'Lección 3: la liquidez en detalle, máximos y mínimos iguales y caza de stops.',
        'Lección 4: order blocks, dónde pueden estar las órdenes grandes.',
        'Lección 5: fair value gaps y cómo reacciona el precio cuando regresa.',
        'Lección 6: premium, discount y la zona óptima de entrada.',
        'Lección 7: killzones y sesiones, cuándo mirar y cuándo quedarse fuera.',
        'Lección 8: el poder del tres y el sesgo diario.',
        'Lección 9: cambio de estructura de mercado, el paso de confirmación.',
        'Lección 10: juntarlo todo en un único modelo de entrada.',
        'Lección 11: gestión del riesgo y tamaño de la posición.',
        'Lección 12: el diario de trading y los errores que más cuestan.',
      ],
    },
    {
      h: 'Palabras que encontrarás',
      list: [
        'Máximo y mínimo de oscilación (swing): un punto de giro donde el precio hizo un máximo o un mínimo y luego se alejó.',
        'Liquidez: órdenes en espera, sobre todo stop loss y órdenes de ruptura, por encima de máximos y por debajo de mínimos.',
        'Barrido (sweep): un movimiento rápido a través de un máximo o un mínimo que recoge las órdenes y después regresa.',
        'Desequilibrio: un movimiento rápido que deja una zona fina donde se cruzaron pocas órdenes.',
        'Fair value gap: el espacio entre la vela uno y la vela tres de un movimiento rápido de tres velas.',
        'Order block: la última vela contraria antes de un movimiento fuerte.',
        'Killzone: una franja del día en la que el mercado suele estar activo.',
        'Cambio de estructura de mercado: una ruptura de estructura tras un barrido que indica que la dirección puede haber cambiado.',
        'Premium y discount: la mitad superior y la mitad inferior de un rango de precio.',
        'Pip: el paso de precio habitual más pequeño en forex. En EUR/USD es 0.0001.',
      ],
    },
    {
      h: 'Lo que ICT no es',
      p: [
        'ICT no es un sistema garantizado ni un atajo hacia el beneficio. Dos traders pueden marcar el mismo gráfico de forma diferente, y una configuración de aspecto perfecto aún puede perder. El método te da una forma estructurada de encontrar operaciones y, lo que es más importante, de decidir cuándo quedarte fuera.',
        'Ten cuidado con los ejemplos de las redes sociales. La gente muestra sus ganadoras y rara vez sus perdedoras. Juzga el método solo con tus propios registros.',
        'La auditoría de backtest propia de PoiReader, sobre sus reglas de ICT y SMC con datos reales de forex y cripto, no confirmó una ventaja (edge) que supere los costes de operar. Trata ICT como una forma de ordenar tu pensamiento y construir disciplina, y deja que los registros de tu cuenta demo muestren si te funciona.',
      ],
    },
    {
      h: 'Errores habituales de principiante',
      list: [
        'Marcar cada máximo y mínimo como liquidez hasta que el gráfico se llena de líneas. Solo importan los evidentes.',
        'Operar el barrido de inmediato, sin esperar al cambio.',
        'Entrar en medio de la nada porque “existe un gap”. Un gap necesita una razón y un stop.',
        'Usar un stop diminuto con una posición enorme.',
        'Aprender muchas palabras nuevas y no probarlas nunca en los gráficos.',
        'Copiar capturas de pantalla de ganadoras de las redes sociales.',
        'Ignorar la hora del día y operar en horas tranquilas.',
      ],
    },
    {
      h: 'Cómo estudiar este curso',
      list: [
        'Lee una lección a la vez y no te apresures. Una lección cada dos o tres días es un buen ritmo.',
        'Después de cada lección, busca la idea en al menos diez ejemplos pasados de un gráfico real, incluidos los que fallaron.',
        'Haz una captura de cada ejemplo y escribe una frase: qué viste y qué pasó después.',
        'Lleva un cuaderno con las palabras nuevas en tu idioma y con tus propias frases.',
        'Usa una cuenta demo hasta que tus resultados sean estables en al menos 50 operaciones.',
      ],
      parts: [{ callout: WARN_TX.es }],
    },
    {
      h: 'Ejercicio práctico',
      p: ['Abre en PoiReader un gráfico de una hora de cualquier par de forex y haz estas cinco tareas. No te preocupes si algunas te resultan difíciles ahora. Repetirás este ejercicio con mejores herramientas después de cada lección.'],
      list: [
        'Marca los tres últimos máximos de oscilación y los tres últimos mínimos de oscilación.',
        'Marca dos máximos o mínimos que estén casi al mismo precio.',
        'Encuentra un lugar donde el precio barrió un máximo o un mínimo y volvió al interior.',
        'Encuentra un movimiento rápido que dejó un gap entre la vela uno y la vela tres.',
        'Escribe las cinco preguntas y respóndelas para el movimiento más reciente del gráfico.',
      ],
    },
    {
      h: 'Comprobación rápida',
      p: ['Intenta responder cada pregunta con tus propias palabras antes de leer la respuesta.'],
      list: [
        '¿Qué es la liquidez en ICT? Órdenes en espera, sobre todo stop loss y órdenes de ruptura, por encima de máximos y por debajo de mínimos.',
        '¿En qué se diferencia un barrido de una ruptura? En un barrido el precio recoge las órdenes y vuelve al interior del rango. En una ruptura se queda más allá del nivel.',
        '¿Qué es un fair value gap? Una zona fina entre la vela uno y la vela tres de un movimiento rápido, donde se cruzaron pocas órdenes.',
        '¿Cuál de las cinco preguntas va primero? El sesgo, la dirección del marco temporal superior.',
        '¿Qué haces cuando una respuesta no está clara? Omite la operación.',
      ],
    },
  ],
  takeaways: [
    'ICT es una forma de leer el precio, no una garantía de beneficio.',
    'Los stops se acumulan por encima de los máximos y por debajo de los mínimos. Eso es liquidez, y el precio suele ser atraído hacia ella.',
    'Los movimientos rápidos dejan gaps y bloques que el precio puede volver a visitar. Eso es desequilibrio.',
    'Un barrido recoge las órdenes y vuelve. Una ruptura se queda. Espera confirmación antes de decidir cuál de las dos estás viendo.',
    'Haz las cinco preguntas en orden y omite la operación si alguna respuesta no está clara.',
    'Decide el stop y el tamaño de la posición antes de entrar, y prueba todo primero en una cuenta demo.',
  ],
};
