# Navidad 2026 — análisis de competencia y plan de campaña

Hoy es **domingo 6 de diciembre de 2026**. Quedan 18 días hasta Nochebuena y
**31 hasta Reyes**, que en España es la fecha que manda. La masterclass abre el
embudo el **jueves 14 de enero**. Todo lo que se haga en navidad tiene que
desembocar ahí, no competir con ello.

---

## 0. Resumen ejecutivo

| | |
|---|---|
| **Oportunidad real** | En posing de competición en España no hay campaña de navidad. Ni una. El nicho está vacío |
| **Ventaja que tienes** | Eres la única con Stripe + cuentas + formaciones grabadas. La competencia cobra por WhatsApp y Google Forms |
| **Producto estrella** | **Bono de 5 clases, 90 €.** Las formaciones grabadas no existen todavía: en navidad solo se vende lo que puedes entregar, y lo que puedes entregar es tu tiempo |
| **Lo que sí es instantáneo** | **El regalo**, no el servicio. El PDF con su nombre llega en treinta segundos; las clases empiezan en enero. Eso basta para ganar la última semana |
| **Mecánica estrella** | **La carta a los Reyes Magos**: tu lista son atletas, no compradoras de regalos. No les vendes: les das la carta para que la manden a su pareja o a su madre |
| **Regla que no se negocia** | En navidad **se añade valor, no se baja el precio**. El 39 € de Fundamentos es la bala del 14 de enero. Si la gastas en diciembre, llegas desarmada al lanzamiento |
| **Fecha límite de la campaña** | 6 de enero, Reyes. No el 25 de diciembre |
| **Bloqueo técnico** | `/api/checkout` exige sesión y acredita el bono **al que paga**. Si el novio compra un bono de 5, las clases se le quedan a él. Hay que resolverlo antes de vender nada |

---

## 1. Qué hace la competencia

### 1.1 En posing de competición: nada

Busqué campañas de navidad de coaches de posing y lo que hay es muy poco y casi
todo viejo:

| Quién | Qué hace | Estado |
|---|---|---|
| **The Posing Pro** (UK) | Vale regalo desde 25 £, con exclusiones (no vale para tutoriales online, bikinis ni programas) | La ficha caduca en 2023. Probablemente muerta |
| **Sania Fitness Posing** (UK) | Bloque de 5 sesiones → mejora gratis del bikini de competición. 15 semanas para consumirlo | Sin fecha. No parece estacional |
| **GlamFit** (bikinis) | Guía de regalos de navidad para competidoras, empujando sus tarjetas regalo | De 2020. Pero la idea sigue viva |
| **Yeray Posing** (España, 161k) | Las clases se piden por un **Google Form** | No puede vender un bono regalo ni queriendo |

**La conclusión que importa**: tu competidor directo más grande en España no
tiene forma de cobrar un regalo online. Tú sí. Esa asimetría dura exactamente lo
que tarde él en montar un checkout, así que se aprovecha este año.

### 1.2 En el sector de al lado (danza, pole, heels, yoga, pilates en España)

Aquí sí hay campañas, y el patrón es muy consistente:

| Quién | Mecánica |
|---|---|
| **OVAT** (Alcalá) | Tarjetas regalo de clases **desde 15 €** + una gala con fecha (22 dic, con Papá Noel). Regalo barato + evento con fecha |
| **Élite Estudio** (Madrid) | Packs navideños de regalo + **intensivo de heels el 26 y 27 de diciembre** + live show el 19. Bonos canjeables en 3 meses |
| **Aquarian Studio** (yoga) | Bono de 4 clases, **nominativo**, enviado por email tras el pago. Caduca a 30 días de la primera clase |
| **Proyecta Pilates** | Tarjeta regalo **personalizada**, 80 €, 4 clases, **6 meses** para canjear |
| **Fitness & Coach** | Bonos de 4/8/12 sesiones + programas online de 1/2/3 meses + **tarjeta digital con el nombre de quien lo recibe y tu mensaje**, lista para Navidad o Reyes |
| **Flame** (Sevilla) | Bonos de navidad con **pago fraccionado** y oferta **hasta el 6 de enero** |

Tres cosas se repiten en todos y son las que hay que copiar:

1. **Entrada barata** (15–25 €) para que un amigo pueda regalar sin pensarlo.
2. **Bono nominativo y personalizado**, con el nombre de ella y el mensaje de
   quien regala. Es lo único que convierte una factura en un regalo.
3. **Caducidad explícita** y **fecha límite el 6 de enero**.

Y una cuarta que casi nadie hace bien: **todos venden el bono por WhatsApp a
mano**. Eso significa que el 24 de diciembre a las 23:00, cuando a alguien le
falta un regalo, ninguno de ellos puede entregarle nada. Tú puedes mandar un PDF
en 30 segundos.

### 1.3 Lo que dicen los manuales de marketing de estudios

De los playbooks del sector (Zenplanner, Zenoti, SmartHealthClubs, Gymdesk) y de
las guías de venta de cursos online (ClassOnLive, BrainsPro), lo que se repite:

- **Vende servicios, no importes.** "Bono de 5 clases" se imagina; "tarjeta de
  90 €" no. Y se canjea más.
- **Vende en diciembre una fecha de arranque de enero.** Mueve facturación a tu
  mes muerto y llena el mes bueno. Esto encaja perfecto contigo: tu temporada
  empieza en abril y las preparaciones arrancan en enero.
- **Regalo, no descuento.** En diciembre el descuento se ignora; el paquete-
  experiencia funciona.
- **La última semana es digital.** Del 20 al 24, y del 2 al 6 de enero, solo
  vende lo que se entrega al instante.
- **El canje se empuja en enero.** El bono vendido y no canjeado es una alumna
  que no tienes. Hay que provocar el canje con una fecha.
- **Email a la lista actual** sigue siendo el canal que vende, no el alcance
  nuevo.

---

## 2. La tensión con el lanzamiento del 14 de enero

Esto es lo que hay que resolver antes de decidir nada.

El plan de la masterclass vende **Fundamentos del Posing a 39 € (de 59 €)
durante 72 horas** como salida barata, y **Camino a la Tarima a 89 €/mes** como
salida principal, con cohorte el 29 de enero.

Si en diciembre pones Fundamentos a 39 € "por navidad", el 14 de enero ya no
tienes oferta. La alumna que lo vio a 39 € en diciembre no siente ninguna prisa
en enero, y la que lo compró en diciembre **no lo abre hasta que empieza la
prep** — que es exactamente la devolución que el plan de la masterclass ya
identificó con Peak Week.

**La regla, entonces:**

> En navidad se añade valor y se cambia el envoltorio. **No se toca el precio de
> los productos que vende la masterclass.**

Lo que sí se puede mover sin romper nada:

- **Los bonos de clases** (90 €, 160 €, 200 €, 360 €) no los vende la
  masterclass. Se pueden empaquetar como regalo a precio de tarifa, con el
  envoltorio como único añadido. **Aquí está el héroe de la campaña.**
- **Camino a la Tarima a 249 €** pago único no se toca: se presenta como regalo
  de Reyes con la plaza de la cohorte del 29 de enero reservada. Eso **adelanta**
  ventas del lanzamiento, no las canibaliza.

### 2.1 Las formaciones grabadas no entran en navidad

Las tres grabadas se graban a finales de diciembre o primeros de enero, así que
en diciembre **no existen**. Eso descarta vender Academy Completa estas
navidades, y conviene mirar por qué con cuidado, porque la tentación de
preventderla va a estar ahí:

- **Fundamentos sí o sí tiene que estar lista el 14 de enero**, porque es la
  salida barata de la masterclass. Ese riesgo ya lo tienes asumido y no es nuevo.
- **Academy Completa son tres cursos.** Peak Week, según tu propio plan, no toca
  hasta marzo. Venderla en diciembre es comprometer tres grabaciones para enero
  cuando solo necesitas una, en el mes en que además tienes que lanzar.
- Y si vendes Fundamentos suelta a 59 € en diciembre, quien la regale verá el 14
  de enero que la masterclass la pone a 39 €. **El regalo salió más caro que la
  oferta pública**, y eso no se arregla con un email.

**Entonces qué se hace con ellas.** Nada en la carta y nada en los precios: se
quedan como **extra sin fecha** en el bono de 5 y en el programa, dicho tal cual:
«y cuando estrene las formaciones grabadas, entras con ellas incluidas». Sin día
y sin mes, no hay promesa que romper, y el que compra percibe más valor por el
mismo precio. Si grabas en enero, es una sorpresa; si se retrasa a febrero, no le
debes nada a nadie.

---

## 3. Quién compra en navidad (y por qué tu lista no es quien paga)

Este es el punto que se falla siempre. Tu lista son **atletas**. En navidad, la
atleta no es la compradora: es **el regalo**. Hay tres compradores distintos y
cada uno necesita un texto diferente.

| Comprador | Qué sabe de posing | Qué le vendes | Cómo llega |
|---|---|---|---|
| **La pareja / la madre / la amiga** | Nada. Sabe que "se prepara para competir" y que eso le importa mucho | Un regalo que demuestra que se ha enterado de qué hace ella. Nunca hables de cuartos de giro: habla de "lo que le falta para subirse a la tarima" | Porque **ella** le manda el enlace |
| **La propia atleta (autorregalo)** | Todo | "Te lo regalas tú con la paga de navidad y en enero arrancas con el posing resuelto" | Tu lista y tu Instagram |
| **Su coach / su equipo** | Sabe de prep, no de posing | Regalar posing a su atleta es cubrir su propio punto ciego. Regalo a varias alumnas a la vez | Mensaje directo, uno a uno. Son pocos y se conocen |

---

## 4. El catálogo de navidad

Tres referencias, y las tres son tiempo tuyo. Ni una más: en 31 días no se
explican seis cosas, y menos todavía las que aún no existen.

| SKU | Qué lleva | Precio | Para quién | Entrega |
|---|---|---|---|---|
| **1. Una clase** | 1 clase individual online de 30 min + pack imprimible | **25 €** | El amigo que quiere regalar algo suyo sin gastar. Es tu entrada barata, el equivalente a los 15 € de OVAT | PDF al instante · clase en enero |
| **2. Bono de 5 clases** ⭐ | 5 clases + evaluación inicial de nivel + revisión por WhatsApp entre clases | **90 €** online · **200 €** presencial | El regalo bueno. Es tu plan más vendido y ya está en tarifa: no hay que inventar nada | PDF al instante · clases de enero a marzo |
| **3. Camino a la Tarima — Regalo de Reyes** | Programa de 12 semanas en grupo de ocho, plaza reservada en la cohorte del 29 de enero. 249 € de una vez o 89 €/mes × 3 | **249 €** | El regalo gordo. Pareja, padres o varios a medias | PDF + llamada de bienvenida |

El bono de 10 (160 € y 360 €) se deja en la página como cuarta opción para quien
pregunte, pero no se empuja: a 160 € el regalo deja de ser un regalo y se
convierte en una decisión, y en diciembre nadie decide.

**El extra sin fecha**, en el 2 y en el 3: «y cuando estrene las formaciones
grabadas, entras con ellas incluidas». Sin día y sin mes. Sube el valor
percibido y no compromete ninguna grabación.

**Extras que van en las tres y no cuestan nada:**

- **PDF nominativo**, con el nombre de ella y el mensaje de quien regala.
- **Elige cuándo se lo da**: ahora, en Nochebuena o la mañana de Reyes. El
  PDF se le manda al comprador en cuanto está y lo entrega él: el enlace de
  pago no recoge hora de envío, y programarlos obliga a estar con el correo a
  medianoche el 24.
- **Los 8 imprimibles** ya están hechos y generan PDF. Coste marginal cero y
  dan volumen al regalo.
- **Revisión personal de su hoja de diagnóstico** de la masterclass del 14. Ojo:
  la masterclass es gratis para todo el mundo, así que "plaza en la
  masterclass" **no es un extra**. La revisión uno a uno sí.

**Sobre el regalo a medias (SKU 3).** Para 249 € funciona muy bien que se junten
tres personas. Stripe no divide el pago, así que la mecánica real es: una paga y
las demás le hacen Bizum. Dilo así en la página, sin montar nada.

---

## 5. La mecánica estrella: la carta a los Reyes Magos

Si solo haces una cosa de este documento, haz esta.

El problema: tu lista quiere el producto pero no es quien paga. La solución no es
venderle más fuerte, es **armarla para que pida**.

Un email y un post, con un PDF o una imagen cuadrada que ella reenvía:

> **"Querida pareja / madre / amiga: este año no quiero otro tanga de bikini."**
>
> Con una lista de tres opciones marcables (25 €, 90 €, 249 €), una línea de por
> qué le importa, y el enlace.

Funciona porque:

- Elimina la conversación incómoda de pedir un regalo caro.
- Hace la venta en **dos pasos** con dos personas distintas, y la atleta es la
  que convence, no tú.
- Es culturalmente exacto en España: la carta a los Reyes se entiende sin
  explicar nada.
- Se comparte. Es el único activo de la campaña con posibilidad real de circular
  por sí solo.

Variante para coaches: el mismo PDF, pero "regala posing a tus atletas", con
precio por volumen a partir de tres.

---

## 6. Calendario: cuatro olas

| Ola | Fechas | Qué se vende | Canal | Mensaje |
|---|---|---|---|---|
| **0. Montar** | **Dom 6 – mar 8 dic** (puente) | Nada | — | Página `/regalo`, 3 enlaces de pago, plantilla del PDF, carta de Reyes |
| **—** | **Jue 10 dic** | Nada | Email 0 de la masterclass | **No es tuya.** Es la que abre el embudo y va a toda la base. La campaña de navidad se aparta ese día |
| **—** | **Vie 11 dic** | Nada | Post del programa en IG | **Camino a la Tarima nunca se ha anunciado**, y es la opción de 249 € de la carta y del regalo. Tiene que estar presentado antes de que empiecen a circular. Ver `docs/programa-post.md` |
| **1. El regalo bueno** | **Lun 14 – sáb 19 dic** | SKU 2 y 3 | Email de la carta el lunes 14 + **post del regalo** el mismo día | "Regálale lo que de verdad le falta". Aquí entra el regalo pensado, el caro |
| **2. Última hora** | **Dom 20 – jue 24 dic** | SKU 1 y 2 | **Post de la carta** el domingo 20 + historias a diario + email el 23 | "A las 23:00 del 24 sigue habiendo regalo". **Nadie en tu sector puede decir esto** |
| **3. Reyes** | **Sáb 26 dic – mié 6 ene** | Las tres + autorregalo | Email el 28 y el 4 + IG | "Los Reyes llegan el 6. Y la paga de navidad, también". Cierre duro el 6 a las 23:59 |
| **4. Canje** | **Jue 7 – jue 14 ene** | Nada nuevo | Email solo a quien tiene bono | "Tienes un regalo sin abrir". Cada canje acaba inscrita en la masterclass del 14 |

### El calendario de publicación, día a día

Las piezas salen de `carrusel/png/<carpeta>/`. Se regeneran con
`node carrusel/_generar-png.js <nombre>`.

| Día | Qué se publica | Formato | Carpeta |
|---|---|---|---|
| **Jue 10 dic** | Email 0 de la masterclass | Email | — |
| **Vie 11 dic** | Carrusel del programa (9) | Feed | `programa` |
| **Lun 14 dic** | Carrusel del regalo (8) | Feed | `navidad` |
| **Lun 14 dic** | Email que entrega la carta de Reyes | Email | — |
| **Dom 20 dic** | Carrusel de la carta (5) | Feed | `carta-reyes` |
| **Dom 20 dic** | Historia 1 · *todavía estás a tiempo* | Historia | `historias` |
| **Lun 21 dic** | Historia 2 · *lo que ya tiene* | Historia | `historias` |
| **Mar 22 dic** | Historia 3 · *las tres opciones* | Historia | `historias` |
| **Mié 23 dic** | Historia 4 · *no hay nada que esperar* + email | Historia + email | `historias` |
| **Jue 24 dic** | Historia 5 · *todavía hay regalo*, por la tarde | Historia | `historias` |
| **Sáb 26 dic** | Historia Reyes 1 · *los Reyes llegan el 6* | Historia | `historias-reyes` |
| **Lun 28 dic** | Historia Reyes 2 · *¿y si te lo regalas tú?* + email | Historia + email | `historias-reyes` |
| **Mié 30 dic** | Historia Reyes 3 · *los nueve apartados* | Historia | `historias-reyes` |
| **Sáb 2 ene** | Historia Reyes 4 · *las tres opciones* | Historia | `historias-reyes` |
| **Dom 3 ene** | Historia Reyes 5 · *con tu nombre o con el suyo* | Historia | `historias-reyes` |
| **Lun 4 ene** | Historia Reyes 6 · *la carta* + segundo email | Historia + email | `historias-reyes` |
| **Mié 6 ene** | Historia Reyes 7 · *se acaba hoy, 23:59*, por la mañana | Historia | `historias-reyes` |
| **Jue 7 ene** | Email de canje: "tienes un regalo sin abrir" | Email | — |
| **Vie 8 ene** | Carrusel del dossier (5) | Feed | `dossier` |
| **Lun 11 ene** | Carrusel de la cohorte de enero (7) | Feed | `cohorte-enero` |
| **Jue 14 ene** | Masterclass en directo | — | — |
| **Vie 15 – dom 17 ene** | Recordatorios del cierre | Historias | — |
| **Dom 17 ene** | Cierre de inscripciones del grupo | — | — |
| **Vie 29 ene** | Arranca el grupo | — | — |

**Reyes va en historias, no en el feed.** Son once días y siete piezas: en el
feed eso es un carrusel que se ve el primer día y se muere, y en historias es
una cada dos días con su enlace. El carrusel existe igualmente en
`carrusel/reyes.html` por si se quiere además un post, pero el plan son las
historias.

**Las fechas del 8 y el 11 de enero no venían del plan original.** El dossier va
detrás del email de canje, cuando ya no hay ruido de regalos, y sirve para
llenar la lista antes del directo. El de la cohorte va el 11 para tener tres
días de aire antes de la masterclass y no amontonarse con el cierre del 17.

**Las dos historias con hora son las que más venden y las que peor caen.** La
del 24 por la tarde y la del 6 por la mañana son las únicas con cuenta atrás
real, y las dos caen en días en los que nadie está pendiente del móvil. Con los
enlaces de pago puestos se venden solas; sin ellos, cada una es un privado que
hay que contestar a mano.

**El regalo se publica antes que la carta.** La carta le pide a la atleta que
reenvíe a su pareja una petición de algo que esa pareja no ha visto en ningún
sitio. Publicando antes el post del regalo, quien reciba la carta puede entrar
al perfil y encontrar en qué consiste y cuánto cuesta. El email del 14 no se
mueve: es el que entrega la carta a la base.

**El email de la ola 1 va el 14, no el 9.** El email 0 de la masterclass sale el
jueves 10 a toda la base y es el que abre el embudo entero: ése no se mueve. Dos
envíos grandes en dos días se pisan, y el del 10 es el que más vale. El lunes 14
la carta de Reyes llega cuando ya está inscrita y caliente.

**Lo instantáneo es el regalo, no el servicio.** En la ola 2 no vendes acceso
inmediato a nada: vendes que el 24 por la noche todavía se puede regalar algo de
verdad, y que llega por email con su nombre en treinta segundos. Las clases
empiezan en enero, y a quien compra un regalo el día 24 eso le da exactamente
igual. Lo que no quiere es presentarse sin nada.

**La ola 4 es la que justifica toda la campaña.** Un bono regalado y no canjeado
es dinero cobrado y alumna perdida. El 7 de enero se empuja el canje y cada
canjeada entra en la sala del 14 de enero ya habiendo pagado algo: es la
audiencia más caliente que vas a tener en ese directo.

**Lo que no harías aunque te apetezca:** un intensivo presencial entre el 26 y el
30 como el de Élite. A ellos les funciona porque venden plazas de grupo de
baile; a ti te obliga a trabajar la semana de navidad para llenar un grupo de
atletas que todavía no están en prep.

---

## 7. Mecánica del bono: las cuatro decisiones

1. **Caducidad: canjeable hasta el 31 de marzo de 2027.** Cubre toda la ventana
   de preparación (enero–marzo) y fuerza el canje antes de que arranque la
   temporada. Dilo en el PDF y en la página. Los bonos normales de The Heels no
   caducan; este sí, y por eso es un SKU aparte.
2. **Nominativo**, con nombre y mensaje. Es lo que hacen Aquarian, Proyecta y
   Fitness & Coach, y es lo que lo hace parecer un regalo.
3. **Entrega por email en PDF**, con fecha de envío a elegir.
4. **Canje con código**, no con "escríbeme". Si el canje depende de un WhatsApp,
   una parte no se canjea nunca.

> **Esto no es asesoría legal.** Caducidad de bonos y tratamiento de los
> anticipos en el IVA conviene confirmarlo con tu asesor antes del 9 de
> diciembre. No encontré fuente fiable y actualizada de 2026 sobre el tema.

---

## 8. Lo que hay que construir (y el bloqueo que hay ahora)

### 8.1 El bloqueo

`src/app/api/checkout/route.ts` hace dos cosas incompatibles con vender regalos:

```
if (!session || !session.user) return 401          // obliga a registrarse
metadata: { userId: session.user.id, planId }      // acredita el bono A QUIEN PAGA
```

Y en `prisma/schema.prisma` **no existe ningún modelo de código, cupón o
regalo**. Lo único que hay es un comentario en `Enrollment.source`, donde
`REGALO` ya figura como valor previsto pero sin nada que lo genere ni lo canjee.

Traducción: hoy, si la madre de una alumna compra un Bono 5, tiene que crearse
una cuenta y **las cinco clases se quedan en la cuenta de la madre**. Sin error y
sin aviso. Vender navidad sobre esto es garantizar incidencias en la semana con
menos capacidad de atención del año.

### 8.2 Opción A — a mano, se lanza hoy *(recomendada)*

| Paso | Esfuerzo |
|---|---|
| 3 **Payment Links** de Stripe (uno por SKU), con campos personalizados "nombre de quien lo recibe" y "tu mensaje" | 1 h |
| Página `/regalo` estática con los 3 SKUs y los enlaces | 3 h |
| Plantilla del PDF del bono, reutilizando `docs/imprimibles/base.css` y el generador que ya existe | 2 h |
| Al cobrar: generas el código a mano, mandas el PDF, lo apuntas. Al canjear: acreditas el `UserPlan` o el `Enrollment` desde admin con `source: REGALO` | 10 min por venta |

A volumen de dos cifras bajas esto sobra, y deja los 31 días para vender en vez
de para programar. **Es lo que yo haría.**

### 8.3 Opción B — modelo `GiftCode`, 1–2 días

Merece la pena **solo** si esperas más de 30 bonos o si lo vas a reutilizar en
cumpleaños y en el Día de la Madre. Lo mínimo:

- `model GiftCode { code, sku, buyerEmail, recipientName, message, deliverAt, redeemedById, redeemedAt, expiresAt }`
- `/api/checkout/regalo` sin sesión (`customer_creation: always`)
- `/canjear` con el código → crea `UserPlan` o `Enrollment` con `source: REGALO`
- Email de entrega programado con Resend, que ya está montado

### 8.4 Una línea que vale la pena en cualquier caso

```ts
allow_promotion_codes: true,
```

en `checkout.sessions.create`. Hoy no está, y sin eso no puedes usar ni un código
de descuento de Stripe para nada: ni navidad, ni recuperar un carrito, ni la
oferta de 72 h del 14 de enero.

---

## 9. Objetivos

No sé el tamaño de tu lista, así que esto va como **ejemplo con una suposición,
no como previsión**. Pon tus números antes de lanzar.

Supongamos 400 contactos activos y 2.000 seguidores:

| Métrica | Supuesto | Resultado |
|---|---|---|
| Conversión de campaña de regalo sobre lista | 2–4 % | 8–16 bonos |
| Ticket medio con este catálogo | ~85 € | **680 – 1.360 €** |
| Camino a la Tarima de regalo | 1–2 | +249 a 498 € |
| **Facturación de diciembre** | | **900 – 1.900 €** |
| **Lo que de verdad mides** | Canjes antes del 14 de enero | **≥ 80 %** |
| **Y esto** | Canjeadas que entran en la masterclass del 14 | **100 %** |

El dinero de diciembre está bien. Pero el objetivo real es llegar al 14 de enero
con diez o quince atletas que ya te han pagado algo y están en la sala. Eso es lo
que mueve las cuatro altas del programa.

---

## 10. Riesgos

| Riesgo | Mitigación |
|---|---|
| **Quemar la lista en diciembre** antes del lanzamiento del 14 | Máximo 4 emails de navidad (14, 23, 28 dic y 4 ene), sin contar el email 0 de la masterclass del día 10. La carta de Reyes no es venta: es un favor que le haces a ella |
| **Prometer una grabación que no está** | En navidad no se vende contenido sin grabar. Las formaciones van como extra sin fecha, nunca como producto ni con día de acceso |
| **Gastar la bala del 39 €** | Fundamentos no se rebaja en diciembre. Punto |
| **Bonos sin canjear** | Caducidad al 31 de marzo + ola 4 de canje + el PDF dice "resérvala en enero, las plazas de enero se llenan" |
| **Incidencias por el bono acreditado a quien paga** | Resolverlo en la ola 0. Es el único requisito técnico de verdad |
| **Que la agenda de enero no aguante** | Si se venden muchos bonos presenciales, enero se te llena de regalos y no de alumnas nuevas. Si pasa, limita el bono presencial a 5 unidades |
| **Vender a quien compite en junio** | El bono de clases no caduca hasta marzo y las grabadas no tienen prisa. Lo único con fecha es Camino a la Tarima: ahí sí hay que preguntar cuándo compite |

---

## 11. Lo primero que haría mañana lunes

1. Confirmar con tu asesor la caducidad y el IVA del anticipo. **15 minutos.**
2. Decidir Opción A o B. (A.)
3. Crear los 3 Payment Links.
4. Escribir la carta a los Reyes Magos. Es el activo que más rinde y el que menos
   cuesta.
5. Página `/regalo` publicada el martes 8 por la noche, para enviar el email el
   miércoles 9.

---

## Fuentes

Competencia directa:
- [The Posing Pro — Gift Voucher](https://theposingpro.com/product/gift-voucher-25/)
- [Sania Fitness Posing](https://saniafitnessposing.wordpress.com/)
- [GlamFit — Christmas Gift Guide for fitness competitors](https://glamfitbikinis.com/blogs/tips-and-tricks/christmas-gift-guide-for-fitness-competitors-and-gym-junkies)

Sector adyacente en España:
- [OVAT — gala de navidad y tarjetas regalo desde 15 €](https://www.dream-alcala.com/ovat-celebra-la-navidad-con-una-gran-gala-de-danza-y-tarjetas-regalo-de-baile-desde-15-euros/)
- [Élite Estudio Madrid — packs e intensivo de heels](https://www.eliteestudio.com/clases-de-baile/)
- [Aquarian Studio — bono de navidad nominativo](https://www.aquarianstudio.es/compra-tu-bono-de-navidad/)
- [Proyecta Pilates — Bono Navidad](https://www.proyectapilates.com/bono-navidad)
- [Fitness & Coach — regala bienestar y salud](https://www.fitness-coach.es/blog/esta-navidad-regala-bienestar-y-salud/)
- [Flame — bonos de navidad hasta el 6 de enero](https://entrenamientoflame.com/%F0%9F%8E%84-que-regalar-esta-navidad-sorprende-con-algo-original-y-saludable-%F0%9F%8E%81/)

Playbooks:
- [Zenplanner — 10 holiday marketing campaigns for fitness studios](https://zenplanner.com/blogs/10-holiday-marketing-campaigns-for-fitness-studios/)
- [SmartHealthClubs — Holiday & New Year gym promotions that fill January](https://smarthealthclubs.com/blog/holiday-new-year-gym-promotion-ideas/)
- [SmartHealthClubs — 5 holiday marketing tips for boutique studios](https://smarthealthclubs.com/blog/5-holiday-marketing-tips-for-boutique-fitness-studios/)
- [Zenoti — January gym marketing ideas](https://www.zenoti.com/thecheckin/january-gym-marketing-ideas)
- [Gymdesk — Hidden gym profits during holiday season](https://gymdesk.com/blog/hidden-gym-profits-during-holiday-season)
- [ClassOnLive — 12 estrategias para vender cursos online en Navidad](https://www.classonlive.com/blog/vender-cursos-online-navidad)
- [BrainsPro — vender cursos online en Navidad](https://brainspro.com/en/vender-cursos-online-en-navidad/)

Internas: `docs/masterclass-embudo.md`, `docs/formacion-academy.md`,
`src/components/landing/Pricing.tsx`, `scripts/seed-formaciones.js`,
`src/app/api/checkout/route.ts`, `prisma/schema.prisma`, `prospeccion/leads.csv`.
