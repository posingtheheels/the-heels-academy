# Los tres correos de Camino a la Tarima

Tres listas distintas, tres correos distintos. **El texto vive en
`scripts/correo-programa.js`**, que es también lo que los manda: así no hay una
copia aquí que se quede vieja y otra allí que sea la que sale de verdad.

```
node scripts/correo-programa.js --lista app                 ← a quién iría
node scripts/correo-programa.js --lista app --a tu@correo   ← una prueba
node scripts/correo-programa.js --lista app --enviar        ← va de verdad
```

Sin `--a` ni `--enviar` no manda nada: enseña la lista y se calla.

| Lista | Quién | Asunto |
|---|---|---|
| `app` | Las que tienen cuenta en la academia (61) | Llevo meses montando esto y todavía no te lo he contado |
| `dossier` | Las que pidieron el dossier (10) | ¿Pudiste leer el dossier? |
| `ficha` | Las que rellenaron la ficha y están en NUEVA o CONTACTADA (1) | Tengo tu ficha — vamos a cuadrar la llamada |

---

## Por qué son tres y no uno

**Porque el punto de partida no es el mismo.** A una hay que explicarle que el
programa existe; otra ya se ha leído seis páginas sobre él; la tercera ya ha
mandado un vídeo de su posing. Un correo genérico a las tres le sobra a dos.

**El de `app`** presenta el programa entero, porque esa gente no lo ha visto
nunca: nunca se ha anunciado. Lleva al dossier, que es el paso de menos
compromiso, y deja la ficha como atajo para quien ya lo tenga claro.

**El de `dossier`** no vuelve a explicar nada. Pregunta si lo leyó, ofrece
resolver dudas por respuesta directa, y lleva a la ficha. Incluye a propósito
un párrafo diciendo que **no hace falta tener fecha de competición**: de las
nueve que lo pidieron en diciembre, sólo una competía en la ventana del grupo
de enero. Las demás no tienen fecha o compiten más tarde, y meterles prisa con
la cohorte es la forma más rápida de perderlas.

**El de `ficha`** no vende: pide dos o tres franjas horarias para la llamada.
Quien ha rellenado una ficha de diez minutos y ha subido un vídeo ya ha dicho
que sí; lo único que falta es una fecha en el calendario.

## Lo que ninguno dice

**La fecha de cierre de inscripciones.** El dossier y los carruseles dicen
domingo 17 de enero, pero esa fecha no está confirmada. Mientras no lo esté, los
correos hablan de «ocho plazas por orden de pago» y no de un día concreto: una
fecha en un correo ya enviado no se puede retirar.

## Antes de mandarlos

- **Prueba siempre con `--a` primero.** Son listas pequeñas y un error de bulto
  se ve en el móvil, no en el código.
- **Que no coincidan con la secuencia de la masterclass.** Dos envíos grandes
  en dos días se pisan.
- **El de `app` va a gente que compró clases sueltas**, no a una lista fría. Si
  alguien responde pidiendo la baja, sácala y contéstale: en una lista de
  sesenta, cada baja bien llevada vale más que un envío extra.
