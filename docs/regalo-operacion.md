# La campaña de regalo — cómo se monta y cómo se opera

Todo lo que hace falta para cobrar, entregar y canjear. Lo que queda por tu
parte son **los tres enlaces de pago**: el resto está construido.

| | |
|---|---|
| **La página** | `/regalo` — pública, sin cuenta. `src/app/regalo/page.tsx` |
| **El catálogo** | `src/lib/regalo-referencias.json` — precios, textos y caducidad |
| **El vale** | `docs/imprimibles/vale-regalo.html` → lo rellena `scripts/vale.js` |
| **El registro** | `vales/vales.csv` — se escribe solo con cada vale |
| **La carta** | `public/regalo/carta-reyes.pdf`, enlazada desde la propia página |

---

## 1. Lo único que falta: los tres enlaces de pago

En Stripe, **Pagos → Enlaces de pago → Nuevo**. Uno por referencia:

| Referencia | Importe | Variable |
|---|---|---|
| Una clase | 25 € | `PAGO_REGALO_CLASE` |
| Cinco clases | 90 € | `PAGO_REGALO_BONO5` |
| El programa de doce semanas | 249 € | `PAGO_REGALO_PROGRAMA` |

En cada uno, antes de guardar, añade **dos campos personalizados** (Stripe los
llama «Campos personalizados»):

1. **«Para quién es»** — texto, obligatorio.
2. **«Tu mensaje»** — texto, opcional.

Sin esos dos campos no sabes a nombre de quién emitir el vale, y tendrías que
perseguir a cada comprador por email.

Un tercero opcional, si quieres automatizar la entrega: **«Cuándo quieres que le
llegue»**, como desplegable con *Ahora · Nochebuena · La mañana de Reyes*.

Después, pega las tres URL en `.env` (en local) y en **Vercel → Settings →
Environment Variables** (en producción). El formato está en `.env.example`.

> **Mientras falte un enlace**, esa tarjeta sale sin botón y con un
> «Escríbeme y lo cerramos en un minuto». No lleva a ningún sitio roto, así que
> puedes publicar la página con uno solo configurado si hace falta.

---

## 2. Cuando alguien compra

Te llega el aviso de Stripe con el nombre de quien recibe el regalo y el
mensaje. Generas el vale con un comando:

```bash
node scripts/vale.js --sku bono5 --para "Ana García" --de "Mamá y papá" --mensaje "Este año te vemos en esa tarima."
```

Los `--sku` posibles son `clase`, `bono5` y `programa`. Sin argumentos el script
te los lista.

Eso hace tres cosas de golpe:

1. Genera un **código** del tipo `HEELS-VDRES`. Sin íes, oes, ceros ni unos:
   alguien lo va a copiar a mano desde el móvil.
2. Deja el **PDF del vale** en `vales/HEELS-VDRES.pdf`, con su nombre, tu
   mensaje, el código y la caducidad.
3. Lo **apunta en `vales/vales.csv`**, que es tu registro de ventas.

Le mandas ese PDF al comprador por email, o directamente a ella si han pedido
que se lo entregues tú en una fecha.

> La carpeta `vales/` está fuera del repositorio a propósito: lleva nombres de
> compradores y de destinatarias. **Haz copia de seguridad del CSV**, porque
> es lo único que relaciona un código con una venta.

---

## 3. Cuando ella canjea

Te escribe con el código. Entonces:

1. Lo buscas en `vales/vales.csv` y compruebas que no esté ya canjeado.
2. Ella se crea la cuenta en la web, que es gratis y tarda un minuto.
3. Le acreditas el bono desde el panel de administración.
4. Marcas `canjeado` como `si` en el CSV.

**Esto es a mano y así tiene que ser este año.** A volumen de dos cifras bajas
son cinco minutos por venta, y montar el canje automático habría sido día y
medio de trabajo que ahora mismo no tienes.

---

## 4. Por qué enlaces de pago y no el checkout de siempre

`/api/checkout` exige sesión iniciada y acredita el bono **a quien paga**. En un
regalo el que paga no es la alumna: es su pareja, su madre o una amiga, que no
se va a crear una cuenta para regalar, y que si la creara se quedaría ella con
las cinco clases.

Los enlaces de pago cobran sin cuenta y recogen el nombre y el mensaje. El alta
la haces tú. Es la diferencia entre poder vender esta navidad y no poder.

---

## 5. Si cambias algo

**Un precio o un texto de las tarjetas** → `src/lib/regalo-referencias.json`.
Lo leen la página y el generador del vale, así que no se pueden descolgar el uno
del otro. **Si cambias un precio, cámbialo también en Stripe**: la página enseña
el número del JSON, pero quien cobra es el enlace.

**El diseño del vale** → `docs/imprimibles/vale-regalo.html`. Comparte
`base.css` con los demás imprimibles. No lo imprimas con
`scripts/imprimir-pdf.js`: es una plantilla con huecos, y ese script la ignora a
propósito.

**La caducidad** → también en el JSON, en `caducidad`. Sale a la vez en la
página y en el vale.

---

## 6. Lo que sigue sin existir

- **Canje automático.** No hay modelo `GiftCode` ni página `/canjear`. Es la
  opción B de la hoja de ruta, y solo merece la pena si pasas de treinta vales o
  si lo vas a reutilizar en el Día de la Madre.
- **Compra de las formaciones grabadas.** No hay página pública ni checkout, y
  el webhook de Stripe sólo sabe crear `UserPlan`, nunca `Enrollment`. Da igual
  mientras no estén grabadas, pero habrá que montarlo antes del 14 de enero,
  que es cuando la masterclass vende Fundamentos.
- **`allow_promotion_codes` en `/api/checkout`.** Una línea que sigue sin estar,
  y sin ella no puedes usar ningún código de descuento de Stripe.
