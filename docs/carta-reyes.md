# La carta a los Reyes Magos — pieza y textos

La pieza central de la campaña de navidad. **No se la mandas tú a quien paga: se
la das a ella para que la reenvíe.** La venta la hace la atleta, que tiene todos
los argumentos y toda la credibilidad. Tú solo pones el enlace.

| | |
|---|---|
| **La carta** | `docs/imprimibles/carta-reyes.html` → `public/regalo/carta-reyes.pdf`, una cara de A4 |
| **Regenerarla** | `node scripts/imprimir-pdf.js carta-reyes` |
| **Post de la carta** | `carrusel/carta-reyes.html` → `carrusel/png/carta-reyes/`, cinco diapositivas. **Le habla a ella** y pide un comentario |
| **Post del regalo** | `carrusel/navidad.html` → `carrusel/png/navidad/`, ocho diapositivas. **Le habla a quien regala** |
| **Regenerarlos** | `node carrusel/_generar-png.js carta-reyes` · `node carrusel/_generar-png.js navidad` |
| **Se publican** | Lunes 14: email de la carta + **post del regalo**. Domingo 20: **post de la carta**. El calendario completo está en `docs/navidad-2026.md` |
| **Las tres opciones** | Una clase 25 € · Cinco clases **90 €** · Doce semanas 249 € |

> **Por qué el regalo va antes que la carta.** La carta le pide a la atleta
> que reenvíe a su pareja una petición de algo que esa pareja no ha visto en
> ninguna parte. Con el post del regalo publicado antes, la carta llega a un
> terreno ya explicado: quien la reciba puede entrar al perfil y encontrar en
> qué consiste, con precios. El email del 14 no se mueve —es el que entrega la
> carta a la base— y el post del 20 la vuelve a poner delante de quien no abre
> correos.

> **Por qué el 14 y no el 9.** El email 0 de la masterclass sale el jueves 10 de
> diciembre a toda la base y es el que abre el embudo: ése no se toca. Dos
> envíos grandes en dos días se pisan. El lunes 14 la carta llega cuando ya está
> inscrita en la masterclass y caliente.

> **Las tres opciones son servicios en directo, a propósito.** Las formaciones
> grabadas no existen todavía. En la carta no se promete ningún contenido que
> no esté grabado: se promete tiempo contigo, que es lo que sí puedes entregar.

> **Ni la carta ni el carrusel llevan fechas.** Ni meses, ni cohortes, ni
> caducidad. Lo único con plazo es «doce semanas», que es la duración del
> programa, no un día del calendario. Así la pieza sigue sirviendo si se mueve
> algo, y no hay nada escrito que luego haya que desdecir.
>
> **La caducidad del bono vive en `/regalo` y en el PDF del vale**, no en la
> carta: unas condiciones dentro de una carta a los Reyes cantan, y quien compra
> las va a leer igualmente antes de pagar.

---

## 1. El email que la entrega

**Lunes 14 de diciembre · a toda la base · un solo enlace**

**Asunto:** Para que no te regalen otro shaker
**Preheader:** Te he escrito la carta. Solo tienes que reenviarla

> Hola [nombre],
>
> Diciembre tiene un problema. La gente que te quiere, quiere regalarte algo de
> lo tuyo. No sabe qué. Y acaba comprándote el cuarto shaker.
>
> Así que la carta te la he escrito yo.
>
> **[Descargar mi carta a los Reyes]**
>
> Está hecha para que la reenvíes tal cual a tu pareja, a tu madre o a quien te
> pregunte estos días qué quieres. Explica en tres párrafos qué es el posing
> para alguien que no tiene ni idea de esto, y lleva tres opciones con precio
> para que elija: una clase, un bono de cinco o el programa de doce semanas.
>
> No tienes que pedir nada ni dar explicaciones. Solo reenviarla.
>
> Alejandra

**Por qué está escrito así.** El asunto no menciona ni navidad ni regalo ni
oferta: menciona el shaker, que es la broma que entiende cualquiera que entrene.
Y el email no le vende nada **a ella** —no puede, no es quien paga—, le hace un
favor. Por eso no lleva precios en el cuerpo: los precios están dentro de la
carta, que es donde los va a leer quien decide.

---

## 2. El mensaje que ella copia y pega

Va debajo del botón de descarga, en la página donde cae, y en el pie del email.
Sin esto, el 14 de diciembre tiene un PDF bonito y ninguna frase con la que
mandarlo.

**Para la pareja:**

> Oye, que me preguntaste qué quería por Reyes y te dije que nada. Mentira. Te
> lo he puesto aquí, que explicártelo por teléfono es un lío 😅

**Para la madre o el padre:**

> Mamá, esto es lo que hago los sábados por la mañana y esto es lo que quiero
> por Reyes. Lo he puesto por escrito porque sé que te vas a quedar con la copla
> mejor leyéndolo que escuchándome a mí.

**Para la amiga del gimnasio o el grupo:**

> Para quien ande buscando qué regalarme: está aquí, y hay opción de ir a
> medias.

---

## 3. El post de la carta — «comenta CARTA»

**Cinco diapositivas, `carrusel/carta-reyes.html`.** Se publica el **domingo
20**, una semana después del email que entrega la carta.

Es el hermano del post del regalo, pero al revés. **Aquél le habla a quien
regala y ella lo reenvía; éste le habla a ella y lo que pide es un
comentario.** El comentario es el producto del post: dispara el alcance, y cada
uno abre un privado donde entregas la carta en mano.

| # | Qué dice | Fondo |
|---|---|---|
| 1 | **Centrada**, con la guirnalda encima del titular: *Cuando te pregunten qué quieres:* **No digas «nada». Ésta es tu carta a los Reyes Magos.** Para que este año te regalen lo que de verdad quieres | Oscuro |
| 2 | Lo que te regalan si dices «nada» (✕ el cuarto shaker, ✕ unas mallas que no son tu talla, ✕ un neceser) / Lo que querías | Rosa fuerte |
| 3 | *Así que te he escrito la carta* | Claro |
| 4 | **La carta, enseñada como un folio** | Rosa claro |
| 5 | **Coméntame CARTA** y te la mando por privado | Rosa fuerte |

**La diapositiva 4 no es decoración.** Si no se ve lo que va a recibir, no se
comenta. Esa imagen sale de la propia carta, capturada tal y como se imprime, e
incrustada en `carrusel/fotos/carta-mockup.js`. **Si cambias el texto de la
carta hay que volver a capturarla**, o el folio del carrusel enseñará la versión
vieja.

### El pie del post

> Coméntame CARTA y te la mando por privado.
>
> Todos los diciembres pasa lo mismo: te preguntan qué quieres, dices «nada», y
> acabas con el cuarto shaker y unas mallas que no son de tu talla.
>
> Así que la he escrito yo. Un folio, dirigido a los Reyes Magos, para que se lo
> reenvíes a tu pareja, a tu madre o a quien te lo pregunte estos días. Explica
> qué es el posing a alguien que no tiene ni idea, y lleva tres opciones con
> precio para que elijan ellos.
>
> Tú no tienes que pedir nada ni dar explicaciones. Solo reenviarla.
>
> Comenta CARTA y te llega al privado.

### Cuando empiecen a comentar

- **Contesta también el comentario**, no solo el privado. Las respuestas cuentan
  como interacción y es lo que mantiene el post vivo durante días.
- **No mandes el mismo mensaje copiado veinte veces.** Instagram limita los
  envíos idénticos en ráfaga, y más si la cuenta no te sigue. Cambia el saludo y
  ve a tandas.
- **El privado no es solo la entrega.** Manda la carta y pregunta una cosa:
  *«¿cuándo compites?»*. Esa respuesta es exactamente la que parte tu lista de
  la masterclass en «Temporada» y «Sin fecha», y aquí la consigues hablando, no
  con un formulario.
- **Apunta quién la pidió.** De toda la campaña, ésa es la gente más caliente
  que vas a tener en enero: han levantado la mano a propósito.

---

## 3 bis. El post del regalo

**Ocho diapositivas, `carrusel/navidad.html`.** Se publica el **lunes 14**, al
abrir la ola de última hora.

Va una semana después del post de la carta a propósito: los dos dicen lo mismo
y publicarlos juntos es quemar dos veces el mismo mensaje. Y además encaja con
quién está comprando cada semana — del 20 al 24 el que anda buscando regalo es
él, y este post le habla directamente a él.

| # | Qué dice | Fondo |
|---|---|---|
| 1 | Las dos fotos + **«El regalo que quiere *tu novia*»**, con «tu novia» en blanco, mas grande y subrayada en oro. Sin la coletilla del shaker · «Tu amiga. Tu hija. La que compite.» | Rosa fuerte |
| 2 | Lo que ya tiene (✕ tres shakers, ✕ dos cintas del pelo, ✕ unas mallas que no son su talla) / Lo que le falta | Oscuro |
| 3 | **9** apartados. La puntúan uno a uno | Rosa fuerte |
| 4 | *El mismo físico. Distinto puesto.* | Claro |
| 5 | *Eso se llama posing* — y quién eres tú | Oscuro |
| 6 | Las tres etiquetas de regalo, con los precios | Rosa claro |
| 7 | *Le envías el vale* — ahora, Nochebuena o la mañana de Reyes | Rosa fuerte |
| 8 | *¿Y si la que compite eres tú?* — mándaselo | Rosa claro |

Las dos fotos de la portada están en `carrusel/fotos/navidad-tacon.webp` y
`navidad-picado.webp`, e incrustadas en base64 dentro de
`carrusel/fotos/navidad-fotos.js`. Van incrustadas, y no enlazadas, porque si
no el botón «Descargar» del propio HTML se rompe: al leer una imagen desde
`file://` el navegador contamina el lienzo y no deja exportarlo. Para cambiarlas,
deja los ficheros nuevos en esa carpeta y vuelve a generar el base64.

**Está dirigido a quien regala, no a la atleta.** Ésa es la jugada: cae en un
feed lleno de competidoras y la que lo lee se lo reenvía. El post hace de carta.
**La diapositiva 8 es la que lo convierte en reenvío**, porque se gira hacia
ella y le dice que lo mande. Sin esa diapositiva, el carrusel solo informa.

**No es el carrusel de testimonios y no tiene que parecerlo.** Aquél es
tipográfico y tranquilo porque la cita manda. Éste tiene que parar el dedo: color
plano, cifras enormes y los fondos alternando para que al pasar se note el ritmo.

### El pie del post

> Esto no es para ti. Es para quien te pregunte qué quieres.
>
> Todos los diciembres pasa lo mismo: te preguntan, dices «nada» y acabas con el
> cuarto shaker y unas mallas que no son de tu talla.
>
> Así que te he escrito la carta a los Reyes. La descargas, se la reenvías a tu
> pareja, a tu madre o a quien te lo pregunte, y ya está: explica qué es el
> posing a alguien que no tiene ni idea y lleva tres opciones con precio para
> que elija.
>
> No tienes que pedir nada ni dar explicaciones. Solo reenviarla.
>
> Una clase, 25 €. Cinco clases, 90 €. El programa de doce semanas, 249 €.
> Llega por email, con su nombre y el mensaje que te escriban.
>
> Y si has llegado hasta aquí porque alguien te ha mandado esto: estás en el
> sitio correcto. El enlace está en la bio.

Las etiquetas, las tuyas de siempre. Si no las tienes decididas: posing,
bikinifitness, wellness, culturismo y competición. **Nada de etiquetas de
regalos genéricas**, que te traen seguidores que no compiten y te ensucian la
lista justo antes del lanzamiento.

### Historias

**Los días 14, 20 y 27, y otra vez el 2 de enero.** Siempre la misma frase y la
misma pregunta como sticker: *«¿Qué te regalaron el año pasado que no has
usado?»*. Las respuestas son el contenido de la historia siguiente y te dejan
conversaciones abiertas con media lista.

---

## 4. La variante para coaches

Son pocos, se conocen y el ticket es el más alto de la campaña. **No va por
email: va uno a uno por mensaje directo**, y media hora de esto puede rendir más
que una semana de historias.

> [Nombre], una cosa rápida y sin compromiso.
>
> Tus chicas compiten en abril y la preparación la llevas tú. El posing es lo
> único que no se entrena en el gimnasio, y es donde se van los puestos entre
> dos físicos iguales.
>
> He montado bonos de regalo para estas navidades. Si quieres regalarles clases
> a varias, me dices cuántas y lo cuadramos. A partir de tres hay precio.
>
> Y si prefieres que esto no lleve tu nombre, te paso la carta que les he
> mandado a ellas para que se la reenvíen a sus familias, y ya está.

Ese último párrafo es el que lo cierra: le quitas de encima el miedo a parecer
que te está vendiendo algo a sus propias alumnas.

---

## 5. Si cambias la carta

Las tres opciones del PDF tienen que ser **exactamente** las de la página
`/regalo` y las de los enlaces de pago de Stripe. Si mueves un precio aquí,
muévelo en los tres sitios y vuelve a imprimir:

```
node scripts/imprimir-pdf.js carta-reyes
```

El PDF sale a `public/regalo/`, que es público y sin autenticación: la carta
tiene que poder abrirla una madre desde un WhatsApp, sin cuenta y sin descargar
nada.

Y los carruseles:

```
node carrusel/_generar-png.js carta-reyes
node carrusel/_generar-png.js navidad
```

Si tocas el **texto de la carta**, hay tres cosas que regenerar y en este orden:
el PDF, la captura del folio y el carrusel que la enseña. La captura se saca con
Chrome sobre `carta-reyes.html`, metiéndole el ancho de un A4, y acaba en
`carrusel/fotos/carta-mockup.js`.

El CSS de los dos carruseles de campaña está compartido en
`carrusel/campana.css`: tocarlo ahí los cambia a la vez.

Y cuando las formaciones grabadas estén listas, **la carta no cambia**: tres
opciones siguen siendo tres. Lo que cambia es lo que hay dentro del bono.
