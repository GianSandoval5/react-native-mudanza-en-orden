<!-- mobile-factory:hero -->
<div align="center">
  <h1>Mudanza En Orden</h1>
  <p>Organiza cajas, objetos frágiles y tareas de mudanza con Expo y MobileLab SQLite.</p>
  <p>
    <a href="https://github.com/GianSandoval5/react-native-mudanza-en-orden/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/GianSandoval5/react-native-mudanza-en-orden/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-245e57?style=flat-square"></a>
    <img alt="Framework" src="https://img.shields.io/badge/framework-React%20Native-245e57?style=flat-square">
  </p>
  <p><a href="CONTRIBUTING.md">Contribuir</a> · <a href="CODE_OF_CONDUCT.md">Código de conducta</a> · <a href="SECURITY.md">Seguridad</a> · <a href="LICENSE">Licencia</a></p>
</div>

<div align="center">

# Mudanza en Orden

### Cada caja ubicada. Cada pendiente visible.

[![React Native CI](https://github.com/GianSandoval5/react-native-mudanza-en-orden/actions/workflows/ci.yml/badge.svg)](https://github.com/GianSandoval5/react-native-mudanza-en-orden/actions/workflows/ci.yml)
[![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo)](https://docs.expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react)](https://reactnative.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Problema](#problema) · [Funciones](#funcionalidades) · [Instalación](#instalación) · [MobileLab](#mobilelab-local) · [Pruebas](#calidad-y-pruebas) · [Arquitectura](#arquitectura)

</div>

## Problema

Una mudanza pequeña puede terminar en cajas sin destino, objetos frágiles olvidados y tareas críticas repartidas entre notas. **Mudanza en Orden** convierte ese caos en un tablero móvil sencillo: registra cajas por ambiente, controla su contenido, guía el sellado y organiza el día de mudanza.

El proyecto usa únicamente semillas sintéticas. No es un inventario asegurado, documento de transporte ni almacenamiento de evidencia legal.

## Funcionalidades

- Panel con avance global, cajas y tareas pendientes.
- Cajas por ambiente con búsqueda visual mediante filtros.
- Registro validado de cajas, destino, objetos y marca de fragilidad.
- Flujo completo: abierta → sellada → entregada, con reglas de consistencia.
- Plan de tareas para antes, durante y después de la mudanza.
- Resumen por ambiente, frágiles y entregas.
- Estados de carga, error y vacío; reintento; diseño adaptable hasta tablet.
- Etiquetas, roles, estados y progreso accesibles para TalkBack y VoiceOver.
- CRUD HTTP persistente mediante la Data API SQLite local de [MobileLab](https://github.com/GianSandoval5/MobileLab).

## Capturas e imagen

La composición promocional fiel a las funciones implementadas está en [`docs/media/mudanza-en-orden-linkedin-1920x1080.jpg`](docs/media/mudanza-en-orden-linkedin-1920x1080.jpg). No se incluyen capturas de simulador no verificadas.

## Stack y versiones

| Tecnología | Versión |
|---|---:|
| Expo SDK | 58.1.1 |
| React Native | 0.88.2 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Node.js | 22.x |
| Jest | 30.5.2 |
| MobileLab CLI | 1.1.0 |

Las versiones de Expo y React Native se validan con `npx expo install --check`. MobileLab se fija a 1.1.0 en la prueba de integración.

## Requisitos

- Node.js 22 y npm.
- Android Studio, un emulador Android o Expo Go compatible.
- Python 3 para la verificación de integración.
- MobileLab CLI 1.1.0 para el sandbox persistente.

## Instalación

```bash
git clone https://github.com/GianSandoval5/react-native-mudanza-en-orden.git
cd react-native-mudanza-en-orden
npm ci
python3 -m pip install mobilelab-cli==1.1.0
mobilelab start
```

En otra terminal:

```bash
npm start
```

Para Android, también puedes usar `npm run android`. El proceso local de MobileLab debe permanecer activo mientras la app usa el sandbox.

## MobileLab local

[MobileLab](https://github.com/GianSandoval5/MobileLab) 1.1.0 aporta una Data API HTTP respaldada por SQLite para desarrollo y CI. No requiere cuenta ni una URL cloud.

Los recursos se declaran en [`mobilelab/data.yaml`](mobilelab/data.yaml):

| Recurso | Ruta | Operaciones |
|---|---|---|
| Cajas | `/api/move-boxes` | GET, PUT por id, DELETE por id |
| Tareas | `/api/move-tasks` | GET, PUT por id |

Las semillas de [`mobilelab/seeds`](mobilelab/seeds) son demostrativas y no contienen información real. El cliente usa HTTP normal; los SDK de eventos de MobileLab no son clientes de base de datos.

### URL por plataforma

| Entorno | `EXPO_PUBLIC_MOBILELAB_URL` |
|---|---|
| Emulador Android | `http://10.0.2.2:4566` |
| Simulador iOS | `http://127.0.0.1:4566` |
| Web / escritorio | `http://127.0.0.1:4566` |
| Dispositivo físico | `http://IP_LAN_DE_TU_EQUIPO:4566` |

Crea un `.env.local` con `EXPO_PUBLIC_MOBILELAB_URL=http://127.0.0.1:4566` cuando necesites sobrescribir el valor por defecto. Las variables `EXPO_PUBLIC_*` se incluyen en el bundle: nunca coloques secretos allí. Para un equipo físico, configura MobileLab para escuchar en la interfaz necesaria y limita el acceso a una red confiable.

### Persistencia real

```bash
python3 scripts/verify_mobilelab.py
```

El script crea un directorio y puerto temporales, compila el adaptador TypeScript, escribe cajas y tareas por HTTP, detiene MobileLab, lo inicia otra vez, confirma la persistencia SQLite y elimina la caja de prueba. Los archivos `.db`, `.db-*`, `.state.json`, claves y datos reales están excluidos de Git.

## Calidad y pruebas

```bash
npx prettier --check App.tsx src test tool
npm run typecheck
npx expo install --check
npm test -- --ci --coverage --runInBand
npx expo export --platform android
python3 scripts/run_mobilelab_checks.py .
```

Las pruebas cubren reglas de dominio, serialización, adaptador HTTP simulado, códigos de error, red, estado y el flujo crítico de registro. La exportación Android verifica el bundle JavaScript/recursos de Expo; **no genera ni se presenta como APK**.

## Arquitectura

```text
src/features/moves/
├── domain/        # entidades, reglas y contrato de repositorio
├── data/          # DTO y adaptador MobileLab inyectable
└── presentation/  # store observable y seis vistas
```

`App.tsx` compone las dependencias. `MoveStore` conoce solo `MoveRepository`; las pruebas sustituyen el adaptador HTTP por `MemoryRepository`. Esta separación permite migrar sin tocar las reglas ni la interfaz.

## De sandbox a producción

MobileLab es un sandbox local de desarrollo/CI, no un backend alojado. Para producción:

1. Implementa `MoveRepository` contra una API autenticada y desplegada.
2. Define autorización por usuario, cifrado, retención, copias de seguridad y observabilidad.
3. Convierte las variables por entorno en configuración de build sin colocar secretos en el cliente.
4. Añade sincronización y resolución de conflictos si habrá uso sin conexión.
5. Conserva el adaptador MobileLab para pruebas deterministas.

## Limitaciones y hoja de ruta

- Requiere el proceso MobileLab local activo; no sincroniza entre dispositivos.
- No adjunta fotos, documentos ni geolocalización.
- No ofrece autenticación, colaboración ni copia cloud.
- Próximos pasos: etiquetas QR locales, exportación a PDF, modo invitado y recordatorios del sistema.

## Comunidad, seguridad y licencia

Consulta [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md) y [CHANGELOG.md](CHANGELOG.md). El código original se distribuye con licencia [MIT](LICENSE); las dependencias conservan sus licencias y avisos propios.

Si este proyecto te resulta útil, una ⭐ ayuda a que más personas lo encuentren.

---

**Gian Sandoval — Arquitecto Mobile**

[GitHub](https://github.com/GianSandoval5) · [LinkedIn](https://www.linkedin.com/in/giansandoval/) · [Web](https://giansandoval.com)


## Conecta con Gian Sandoval

Si este proyecto te sirve, deja una ⭐ en el repositorio para apoyar la serie de proyectos abiertos.

- GitHub: https://github.com/GianSandoval5
- LinkedIn: https://www.linkedin.com/in/giansandoval/
- Web: https://giansandoval.com

**Gian Sandoval — Arquitecto Mobile**
