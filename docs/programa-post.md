# El post del programa — presentar Camino a la Tarima

Camino a la Tarima lleva meses existiendo en `src/lib/programa.ts`, en el
dossier y en la página `/solicitud`, y **cero veces en el perfil**. Este post lo
presenta.

| | |
|---|---|
| **Origen** | `carrusel/programa.html` |
| **PNG** | `carrusel/png/programa/`, nueve diapositivas 1080×1350 |
| **Regenerar** | `node carrusel/_generar-png.js programa` |
| **Se publica** | Viernes 11 de diciembre |
| **Adónde lleva** | `posingtheheels.com/solicitud` — página pública, sin cuenta |

---

## 1. Por qué ahora y no en enero

El plan de la masterclass vende este programa el 14 de enero, así que la
tentación es callarse hasta entonces. **Hay que hacer lo contrario, y por dos
razones.**

**La primera es que ya lo estás vendiendo.** En la carta a los Reyes y en el
carrusel del regalo, 249 € es la opción grande. Nadie regala un programa del que
no ha oído hablar nunca, y menos una madre que entra en tu perfil a ver qué es
eso que le ha pedido su hija y no encuentra ni una publicación.

**La segunda es que arregla el punto más flojo del lanzamiento.** Cerrar un
programa de 249 € en los últimos nueve minutos de una masterclass es pedirle al
público que descubra y decida a la vez. Si en diciembre ya saben qué es, el 14
de enero solo tienen que decidir.

### Y si se llena el grupo de enero en diciembre

Que se llene. Tienes dos cohortes, y una que ya va por la mitad es la prueba
social más fuerte que puedes llevar al directo: *«el grupo de enero está
cerrado, quedan equis plazas en el de febrero»* vende mejor que ocho plazas
vacías. Lo que no se puede es llegar al 14 de enero con el programa todavía sin
estrenar.

---

## 2. Las nueve diapositivas

| # | Qué dice | Fondo |
|---|---|---|
| 1 | *Llevo meses montándolo y aún no te lo he contado* · **Camino a la Tarima** | Oscuro |
| 2 | *A doce semanas todavía se cambia el físico.* A seis ya no. **El porqué de que dure doce** | Rosa fuerte |
| 3 | **12** semanas · **16,5** horas en directo · **8** atletas por grupo | Oscuro |
| 4 | Qué hay dentro: las siete cosas que incluye | Claro |
| 5 | Las cuatro fases, semana a semana | Rosa claro |
| 6 | *En la semana 9 te puntúo* — con la hoja del juez, sobre 45 | Oscuro |
| 7 | **249 € de una vez, o 89 € al mes × 3** | Rosa claro |
| 8 | Cómo se entra: ficha, llamada de quince minutos, plaza | Rosa fuerte |
| 9 | **Ocho plazas por grupo** · fechas del grupo de enero y cierre de inscripciones · la ficha, en la bio | Rosa claro |

**El precio no aparece hasta la séptima, a propósito.** Es un post explicativo,
no un post de venta: primero se entiende qué es, y para entonces 249 € por doce
semanas y 16,5 horas en directo se lee solo.

**Las semanas van hacia delante: la 1 es la primera y la 12 la última.** Ojo con
esto, porque el imprimible `plan-12-semanas` las cuenta al revés: se subtitula
«De hoy a tu tarima» y allí la semana 1 es la última antes de competir.

Las dos numeraciones se defienden solas —un plan de práctica cuenta hacia tu
fecha, que es distinta para cada atleta; un programa en cohorte cuenta desde que
arranca, que es fijo para las ocho—, pero **no se pueden mezclar dentro de la
misma pieza**, que es justo lo que pasaba en la primera versión de este carrusel:
las fases iban hacia atrás y el simulacro hacia delante. Si algún día quieres
unificarlas, el sitio a tocar es el imprimible.

**Un simulacro, no dos.** `MODALIDADES` da uno en grupo. La diapositiva seis
habla de uno y lo compara con la nota del primer día.

**Solo hay grupo.** El post no menciona la modalidad individual ni para
descartarla: nombrar algo que no vendes solo siembra la duda. Y ya no hace
falta, porque **la individual esta retirada tambien del producto**: fuera de
`src/lib/programa.ts`, fuera de `/solicitud` y fuera del formulario. Lo unico
que queda de ella es `MODALIDADES_TODAS`, una etiqueta para poder leer en el
panel las solicitudes guardadas antes de retirarla.

**Todo lo que dice sale del producto, no de mi cabeza.** Las siete líneas de la
cuatro son literalmente `MODALIDADES[0].incluye` de `src/lib/programa.ts`, y las
cuatro fases son las del imprimible `plan-12-semanas`. Si cambias el programa,
cámbialo en los dos sitios.

---

## 2 bis. El carrusel corto, el que pide el correo

**Cinco diapositivas, `carrusel/dossier.html`** → `carrusel/png/dossier/`.
Se regenera con `node carrusel/_generar-png.js dossier`.

Es el hermano corto del de arriba y **no explica el programa**: enseña la
forma, dice que hay un dossier y manda a `/programa` a dejar el correo.

| # | Qué dice | Fondo |
|---|---|---|
| 1 | *Camino a la Tarima* · **Programa 12 semanas** | Oscuro |
| 2 | *Es para ti si…* — siete casos, del que compite al que debuta, y cierra con el de querer conocer a otras que están en lo mismo | Claro |
| 3 | **12** semanas · **16,5** horas · **8** plazas | Rosa fuerte |
| 4 | *Lo he puesto todo en un dossier* — qué lleva dentro | Oscuro |
| 5 | *Te lo mando por email* · posingtheheels.com/programa | Rosa fuerte |

**Por qué no repite las fases ni los nueve apartados.** Si lo cuenta todo en
el post, nadie deja el correo, y el correo es el objetivo. El de nueve
diapositivas es para quien ya pregunta; éste es para abrir lista.

**Cuál usar.** El largo cuando presentas el programa o alguien pregunta qué es.
El corto en historias y en el feed cuando lo que quieres es lista para enero.

---

## 2 ter. El carrusel de la cohorte, el que mete prisa

**Seis diapositivas, `carrusel/cohorte-enero.html`** → `carrusel/png/cohorte-enero/`.
Se regenera con `node carrusel/_generar-png.js cohorte-enero`.

El tercero del programa y el unico con prisa. Los otros dos explican y abren
lista; este pone fecha, dice que son ocho y cierra.

| # | Qué dice | Fondo |
|---|---|---|
| 1 | **El grupo de enero empieza el 29** (el 29 resaltado en oro) | Rosa fuerte |
| 2 | **29** de enero · viernes, primera sesión en directo | Oscuro |
| 3 | *Si compites en abril, son las tuyas* — el simulacro a tres semanas de tu tarima | Claro |
| 4 | Las fechas: viernes 29 · semana 9 · viernes 16 | Rosa claro |
| 5 | *Ocho plazas. Ni una más* — y por orden de pago | Oscuro |
| 6 | *Las inscripciones se cierran* · **domingo 17 de enero** | Rosa fuerte |

**Las fechas salen de `COHORTES.ENERO` en `src/lib/programa.ts`**, que es lo que
ya enseña `/solicitud`. Si se mueve el calendario hay que cambiarlo en los dos
sitios.

**El cierre del domingo 17 es una propuesta, no un dato tuyo.** Coincide con el
cierre de la ventana de la masterclass, para que haya un solo email de cierre y
una sola urgencia. Si prefieres otra fecha, se cambia en la diapositiva 6.

---

## 3. El pie del post

> Esto es Camino a la Tarima. Nunca os lo he enseñado por aquí y ya va siendo
> hora.
>
> Son doce semanas en directo conmigo, en grupos de ocho, para que llegues a tu
> tarima sin improvisar nada: la pose, la caminata, la rutina, la cara y la
> semana previa.
>
> Lo monté porque una clase suelta te arregla una pose, pero no te arregla una
> preparación. Y porque a doce semanas de tu competición todavía se puede
> cambiar el físico; a dos, lo único que sigue abierto es cómo se ve ese físico.
>
> En el carrusel está todo: qué incluye, las cuatro fases, el simulacro
> puntuado, cuánto cuesta y cómo se entra.
>
> Ocho plazas por grupo. La ficha está en la bio: son diez minutos, y luego
> hablamos quince.

---

## 4. Dos cosas que hay que confirmar antes de publicar

**Las fechas de la diapositiva 9.** Dice que el grupo de enero arranca el 25 y
termina el 16 de abril. Sale de `COHORTES.ENERO` en `src/lib/programa.ts`, que
es lo que ya enseña `/solicitud`. Es el único sitio del carrusel con fechas: si
el calendario no está cerrado, se quita esa frase y se deja solo «ocho plazas
por grupo».

**El enlace de la bio.** Tiene que apuntar a `/solicitud` **antes** de publicar.
La página es pública y el formulario no pide cuenta, así que funciona tal cual;
lo único que falta es que el enlace esté puesto.

---

## 5. Dónde encaja en diciembre

| Día | Qué sale | Canal |
|---|---|---|
| Jue 10 | Masterclass: el email 0 abre el embudo | Email |
| **Vie 11** | **Este post** | Instagram |
| Lun 14 | La carta a los Reyes — *comenta CARTA* | Email + Instagram |
| Sáb 20 | El regalo — dirigido a quien compra | Instagram |

**Va el 11 y no después** porque tanto la carta como el carrusel del regalo
ofrecen las doce semanas como la opción grande. Cuando el 14 empiecen a circular
cartas por WhatsApp, el que entre a mirar el perfil tiene que encontrarse esto
arriba.

Y es un post, no un email: no gasta ninguno de los cuatro envíos de la campaña.

---

## 6. Después de navidad

Este carrusel no es de navidad y no caduca el 6 de enero. **Se reutiliza tal
cual** en la ventana de la masterclass, cambiando solo la diapositiva 9 por la
cohorte que toque. Es el post de referencia del programa: el que se fija en el
perfil y el que se manda cuando alguien pregunta «¿y eso qué es?».
