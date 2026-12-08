# Formación Academy — especificación técnica

Nueva línea de producto dentro de la academia: **formaciones grabadas on-demand**.
Sin `Slot`, sin `Booking`, sin agenda. Se compra, se accede y se ve.

Convive con las dos líneas existentes (Pack Preparación y Clases/Bonos) sin
modificar `Plan`, `UserPlan`, `Slot` ni `Booking`.

---

## 0. AVISO PREVIO — la subida de precios de septiembre

No es parte de este proyecto, pero hay que resolverlo antes y afecta a cobros
reales.

Los seis planes tienen un `stripePriceId` vivo apuntando a los importes viejos:

```
Clase Individual Online        20 €  price_1THfQhF0S6rjvcaWUstspP1m
Clase Individual Presencial    35 €  price_1THfR0F0S6rjvcaWMVecKdYt
Bono 5 Clases Online           75 €  price_1THfRQF0S6rjvcaWBbvrfmWq
Bono 10 Clases Online         140 €  price_1THfSDF0S6rjvcaWGLEyI05H
Bono 5 Clases Presencial      165 €  price_1THfRrF0S6rjvcaWxfvKykxB
Bono 10 Clases Presencial     300 €  price_1THfSfF0S6rjvcaWkkmaa5LT
```

La UI muestra `plan.price`, pero el cobro usa `plan.stripePriceId`
(`src/app/api/checkout/route.ts`). **Si se cambia el precio en la base de datos
sin crear Precios nuevos en Stripe, la alumna ve 90 € y se le cobran 75 €**, sin
error ni aviso. Los Precios de Stripe son inmutables: hay que crear uno nuevo y
actualizar el identificador.

Checklist de la subida:

1. Crear los 6 Precios nuevos en Stripe (los viejos se archivan, no se borran:
   pueden existir sesiones de checkout en vuelo).
2. Actualizar `Plan.price` **y** `Plan.stripePriceId` en la misma operación.
3. Actualizar los importes escritos a mano en `prisma/seed.js`,
   `src/components/landing/Pricing.tsx` y `src/components/landing/Plans.tsx`.
4. Los `UserPlan` ya vendidos no se tocan: las sesiones están acreditadas y los
   bonos de The Heels no caducan.

---

## 1. Por qué no se reutiliza `Plan`

1. `Plan.totalSessions` es obligatorio y el webhook crea un `UserPlan` con saldo.
   Una formación no tiene sesiones: la alumna acabaría con un bono canjeable en
   el calendario.
2. `/api/plans` y `/api/user/plans` devuelven todos los planes activos sin filtro
   de familia, y `dashboard/planes` los agrupa por `type` ONLINE/PRESENCIAL. Un
   curso aparecería mezclado con los bonos.
3. `/api/checkout` recibe `{planId}` y el webhook solo sabe crear `UserPlan`.

Sí se reutiliza, en cambio: la idempotencia de Stripe (`stripeSessionId @unique`
+ captura de `P2002`), `react-markdown`/`remark-gfm`/`rehype-raw` para el
contenido de las lecciones, NextAuth, Resend y Supabase Storage.

---

## 2. Modelo de datos

Seis modelos nuevos. En `User` solo se añaden las relaciones inversas
`enrollments Enrollment[]` y `lessonProgress LessonProgress[]`.

```prisma
model Course {
  id             String   @id @default(cuid())
  slug           String   @unique
  title          String
  subtitle       String?
  description    String   @db.Text
  coverImage     String?
  level          String   @default("TODOS")   // INICIACION | INTERMEDIO | AVANZADO | TODOS
  price          Float
  compareAtPrice Float?
  stripePriceId  String?
  durationMin    Int      @default(0)         // suma cacheada de las lecciones
  published      Boolean  @default(false)
  featured       Boolean  @default(false)
  order          Int      @default(0)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  modules        CourseModule[]
  enrollments    Enrollment[]

  @@index([published])
}

model CourseModule {
  id       String   @id @default(cuid())
  courseId String
  title    String
  summary  String?
  order    Int      @default(0)
  course   Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)
  lessons  Lesson[]

  @@index([courseId])
}

model Lesson {
  id            String  @id @default(cuid())
  moduleId      String
  title         String
  content       String? @db.Text        // Markdown
  videoProvider String?                 // VIMEO | BUNNY
  videoId       String?                 // identificador, nunca una URL reproducible
  durationMin   Int     @default(0)
  free          Boolean @default(false) // lección escaparate, visible sin comprar
  order         Int     @default(0)
  module        CourseModule     @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  resources     LessonResource[]
  progress      LessonProgress[]

  @@index([moduleId])
}

model LessonResource {
  id       String @id @default(cuid())
  lessonId String
  name     String
  path     String              // ruta en bucket PRIVADO de Supabase
  sizeKb   Int    @default(0)
  lesson   Lesson @relation(fields: [lessonId], references: [id], onDelete: Cascade)

  @@index([lessonId])
}

model Enrollment {
  id              String    @id @default(cuid())
  userId          String
  courseId        String
  source          String    @default("COMPRA")  // COMPRA | BUNDLE | MEMBRESIA | REGALO
  paymentStatus   String    @default("PAGADO")
  stripeSessionId String?   @unique             // misma idempotencia que UserPlan
  amountPaid      Float?
  createdAt       DateTime  @default(now())
  expiresAt       DateTime?                     // null = acceso de por vida
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  course          Course    @relation(fields: [courseId], references: [id])

  @@unique([userId, courseId])
  @@index([userId])
}

model LessonProgress {
  id          String   @id @default(cuid())
  userId      String
  lessonId    String
  completed   Boolean  @default(false)
  secondsSeen Int      @default(0)
  updatedAt   DateTime @updatedAt
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  lesson      Lesson   @relation(fields: [lessonId], references: [id], onDelete: Cascade)

  @@unique([userId, lessonId])
  @@index([userId])
}
```

`@@unique([userId, courseId])` evita la doble compra, pero obliga a tratar
`P2002` en el webhook como "ya matriculada" y no como fallo — igual que se hace
hoy con los bonos.

---

## 3. Refactor del checkout (único cambio en código existente)

`src/app/api/checkout/route.ts`
- entrada: `{ planId }` -> `{ kind, itemId }` con `kind` en `{ PLAN, COURSE, BUNDLE }`
- metadata de Stripe: `{ userId, kind, itemId }`

`src/app/api/webhooks/stripe/route.ts`
- `switch (metadata.kind)`:
  - `PLAN` -> crea `UserPlan` (comportamiento actual, intacto)
  - `COURSE` -> crea `Enrollment`
  - `BUNDLE` -> crea una `Enrollment` por cada formación del pack
- **compatibilidad hacia atrás**: si `kind` viene vacío, se trata como `PLAN`.
  Sin esto, los reintentos de sesiones anteriores al despliegue se pierden.

---

## 4. Rutas

### Alumna

| Ruta | Qué hace |
|---|---|
| `/dashboard/formacion` | Catálogo: "Mis formaciones" + "Descubre" |
| `/dashboard/formacion/[slug]` | Ficha, temario, lección gratuita, CTA de compra |
| `/dashboard/formacion/[slug]/[leccion]` | Reproductor, temario lateral, marcar completada |
| `/formacion`, `/formacion/[slug]` | Versión pública indexable (fase 3) |

### Admin

| Ruta | Qué hace |
|---|---|
| `/admin/formaciones` | Alta, edición, publicar / despublicar |
| `/admin/formaciones/[id]` | Módulos y lecciones, orden, recursos |
| `/admin/formaciones/matriculas` | Quién tiene qué, regalar acceso |

Añadir la entrada correspondiente a `navItems` en `src/app/dashboard/layout.tsx`
y `src/app/admin/layout.tsx` (son arrays declarativos).

### API

- `GET  /api/courses` — catálogo publicado
- `GET  /api/courses/[slug]` — ficha con temario (sin `videoId`)
- `GET  /api/courses/[slug]/lessons/[id]` — **único punto que entrega vídeo**
- `POST /api/progress` — marca lección completada / segundos vistos
- `POST /api/checkout` — refactorizado (ver seccion 3)

---

## 5. Seguridad del contenido

Regla de oro: la única forma de obtener contenido reproducible es
`GET /api/courses/[slug]/lessons/[id]`, que en este orden:

1. valida la sesión de NextAuth,
2. comprueba `Enrollment` vigente para ese `courseId` (o `lesson.free === true`),
3. pide al proveedor de vídeo un token de vida corta,
4. responde con la URL firmada — nunca con el `videoId` crudo si el proveedor
   permite evitarlo.

Recursos descargables: bucket **privado** de Supabase + `createSignedUrl(path, 60)`.
No usar el bucket `feedbacks` actual: es público y se sube desde el cliente con
la anon key.

**Vídeo**: no alojarlo en Supabase Storage (sin transcodificación, sin streaming
adaptativo, egress facturado). Se usa **Bunny Stream** con tokens firmados y en
BD se guarda solo el identificador (ver seccion 9).

**Pendiente**: confirmar que `scripts/enable-rls.js` cubre las tablas nuevas.

---

## 6. Cumplimiento

- **IVA de servicios digitales (UE/OSS)**: activar Stripe Tax y facturación
  automática **antes** de la primera venta.
- **Derecho de desistimiento**: checkbox obligatorio de renuncia expresa al
  desistimiento por acceso inmediato, guardado junto a la matrícula.

---

## 6bis. Estado: F0 implementada (pendiente de aplicar)

Todo el código está escrito y el proyecto compila. **La base de datos todavía no
se ha tocado**: la migración la ejecuta la dueña del proyecto.

Ficheros nuevos:

```
prisma/schema.prisma                              +6 modelos (y 2 relaciones en User)
src/lib/admin-auth.ts                             guarda de rol ADMIN reutilizable
src/lib/courses.ts                                slug + recálculo de duración
src/app/api/admin/courses/route.ts                GET listado · POST alta
src/app/api/admin/courses/[id]/route.ts           GET · PATCH · DELETE
src/app/api/admin/courses/[id]/modules/route.ts   POST módulo
src/app/api/admin/modules/[id]/route.ts           PATCH · DELETE
src/app/api/admin/modules/[id]/lessons/route.ts   POST lección
src/app/api/admin/lessons/[id]/route.ts           PATCH · DELETE
src/app/admin/formaciones/page.tsx                listado y alta
src/app/admin/formaciones/[id]/page.tsx           ficha, módulos y lecciones
scripts/seed-formaciones.js                       temario de las 3 formaciones
docs/formacion-academy-migracion.sql              SQL exacto de la migración
```

El SQL generado es **puramente aditivo**: 7 `CREATE TABLE`, 11 `CREATE INDEX` y
7 `ADD FOREIGN KEY`. Ni un `DROP`, ni un `ALTER` sobre tablas existentes. No hay
riesgo para los datos actuales.

Nota: la séptima tabla es `GlobalConfig`, que estaba declarada en el esquema pero
nunca llegó a crearse en producción. No la usa ningún código, así que crearla es
inocuo — pero confirma que el esquema y la base habían divergido.

Para aplicarlo:

```
npx prisma db push                            # crea las tablas
node scripts/seed-formaciones.js              # carga los 3 temarios en borrador
```

Después, el contenido se gestiona desde `/admin/formaciones`.

Reglas de negocio ya cubiertas por la API:

- Una formación **no se puede publicar sin lecciones**.
- Una formación **con matrículas no se puede borrar** (hay que despublicarla):
  borrarla dejaría sin producto a quien ha pagado.
- `Course.durationMin` se recalcula solo al crear, borrar o editar lecciones.
- Todo endpoint exige rol `ADMIN`.

---

## 7. Fases

- **F0 — Cimientos (~1 sem)**: schema, migración, seed, CRUD de admin. Nada visible.
- **F1 — MVP vendible (~2 sem)**: catálogo, ficha, checkout multiproducto,
  webhook, gate de acceso, reproductor, email de bienvenida. Primera venta.
- **F2 — Retención (~1 sem)**: progreso, "continuar donde lo dejaste",
  certificado PDF, recursos, emails a los 3 y 10 días.
- **F3 — Escalar (~2 sem)**: landing pública SEO, cupones, bundle "Ruta
  Competidora", Stripe Tax, cross-sell con bonos.
- **F4 — Catálogo**: producir Rutina Individual y Fundamentos, montar el bundle
  "Ruta Competidora", analítica de finalización por lección. La membresía queda
  en reserva.

---

## 8. Catálogo y precios

Los precios se derivan de la **tarifa de septiembre de 2026**, que mueve la banda
de 28–40 €/h a 32–50 €/h:

| Producto | Hasta ahora | Septiembre | Subida | €/h antes | €/h sept. |
|---|---|---|---|---|---|
| Clase suelta online | 20 € | 25 € | +25 % | 40 €/h | 50 €/h |
| **Bono 5 online** | 75 € | **90 €** | +20 % | 30 €/h | **36 €/h** |
| **Bono 10 online** | 140 € | **160 €** | +14 % | 28 €/h | **32 €/h** |
| Clase suelta presencial | 35 € | 50 € | +43 % | 35 €/h | 50 €/h |
| Bono 5 presencial | 165 € | 200 € | +21 % | 33 €/h | 40 €/h |
| Bono 10 presencial | 300 € | 360 € | +20 % | 30 €/h | 36 €/h |

El ancla son **los bonos online (36 y 32 €/h)**, no la clase suelta ni el
presencial: es el producto con el que la alumna compara realmente una formación
grabada.

Regla aplicada: `duración × 36 €/h × 0,8`, redondeado a terminación en 9. A la
baja por ser diferido, compensado al alza por ser acceso de por vida y repasable.

| Formación | Contenido | Duración | Precio |
|---|---|---|---|
| Peak Week & Backstage | Protocolo de la semana, tanning, timing, maleta | 3 módulos · ~60 min | 29 € |
| Rutina Individual | Construcción, música, transiciones, presencia en tarima | 4 módulos · ~90 min | 39 € |
| Fundamentos del Posing | Poses obligatorias por categoría, colocación, manos y gesto | 6 módulos · ~2 h | 59 € |
| **Ruta Competidora** (bundle) | Las tres + guía PDF | 13 módulos · ~4,5 h | 89 € |

Dos techos deliberados:

1. La Ruta (89 €) queda justo por debajo del **Bono 5 online (90 €)**: "toda la
   formación por menos que un bono de cinco clases". El tiempo en directo sigue
   siendo el producto caro.
2. Con Fundamentos a 59 €, el salto a la Ruta son 30 € por el triple de
   contenido — el bundle se vende casi solo.

Efecto lateral favorable: con la clase suelta online a 25 € (antes 20 €), Peak
Week a 29 € deja de competir de frente con una clase y pasa a parecer barata.

**Posicionamiento**: la formación es el paso *previo* a la clase, no una clase
barata. Copy de referencia: "llega a tu clase sabiéndote las poses y usa tu hora
conmigo para pulir, no para aprender lo básico".

---

## 9. Decisiones tomadas

| Decisión | Resolución | Motivo |
|---|---|---|
| Proveedor de vídeo | **Bunny Stream** | Vimeo Standard son ~400 €/año fijos = 4-5 ventas de la Ruta solo para el hosting. Bunny cobra por uso (catálogo de ~5 GB, céntimos/mes) e incluye tokens firmados para el gate. |
| Caducidad del acceso | **De por vida** (`expiresAt: null`) | Coherente con los bonos, que ya no caducan. Es el argumento que sostiene el precio. |
| Membresía | **No, por ahora** | Público estacional y catálogo corto: se ve en tres semanas y se cancela. Mantenerla exige contenido nuevo cada mes. El esquema la deja preparada (`source` admite `MEMBRESIA`, `expiresAt` admite null) sin coste. |
| Contenido inicial | **Peak Week & Backstage** | La más corta (~60 min, un día de grabación) y la más urgente para la alumna. Valida la demanda antes de producir 4,5 h de vídeo. |

Nota aparte, no aplicada: a 28–30 €/h la tarifa en directo está por debajo de
mercado para preparación de posing especializada. Revisarla subiría el techo de
todo lo demás, pero afecta a alumnas actuales y es decisión de negocio.
