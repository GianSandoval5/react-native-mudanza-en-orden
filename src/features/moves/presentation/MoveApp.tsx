import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  addItem,
  deliverBox,
  momentLabel,
  MoveBox,
  MoveTask,
  Room,
  roomLabel,
  sealBox,
  statusLabel,
  TaskMoment,
  toggleItem,
  toggleTask,
} from "../domain/models";
import { MoveStore } from "./store";

type Screen =
  | { name: "home" }
  | { name: "boxes" }
  | { name: "boxForm" }
  | { name: "box"; id: string }
  | { name: "tasks" }
  | { name: "summary" };
const colors = {
  ink: "#17272E",
  blue: "#255E6B",
  aqua: "#3F8F87",
  pale: "#DDECE8",
  cream: "#F7F2E8",
  white: "#FFFFFF",
  amber: "#D78A34",
  coral: "#B95950",
  muted: "#627177",
  border: "#D6DFDC",
};
const rooms: Room[] = [
  "kitchen",
  "bedroom",
  "living",
  "bathroom",
  "office",
  "other",
];
const moments: TaskMoment[] = ["before", "movingDay", "after"];

export function MoveApp({
  store,
  endpoint,
}: {
  store: MoveStore;
  endpoint: string;
}) {
  const [, render] = useState(0);
  const [stack, setStack] = useState<Screen[]>([{ name: "home" }]);
  const screen = stack[stack.length - 1] ?? { name: "home" as const };
  useEffect(() => store.subscribe(() => render((v) => v + 1)), [store]);
  useEffect(() => {
    void store.refresh();
  }, [store]);
  const push = (next: Screen) => setStack((value) => [...value, next]);
  const back = () =>
    setStack((value) => (value.length > 1 ? value.slice(0, -1) : value));
  const home = () => setStack([{ name: "home" }]);
  return (
    <SafeAreaView style={styles.safe}>
      {screen.name === "home" && (
        <Home store={store} endpoint={endpoint} push={push} />
      )}
      {screen.name === "boxes" && (
        <Boxes store={store} onBack={back} push={push} />
      )}
      {screen.name === "boxForm" && (
        <BoxForm
          onBack={back}
          onSave={async (value) => {
            if (await store.saveBox(value)) home();
          }}
        />
      )}
      {screen.name === "box" && (
        <BoxDetail
          store={store}
          id={screen.id}
          onBack={back}
          onDeleted={home}
        />
      )}
      {screen.name === "tasks" && <Tasks store={store} onBack={back} />}
      {screen.name === "summary" && <Summary store={store} onBack={back} />}
    </SafeAreaView>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  return (
    <View style={[styles.shell, { width: Math.min(width, 820) }]}>
      {children}
    </View>
  );
}
function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      ) : (
        <View style={styles.space} />
      )}
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.space} />
    </View>
  );
}
function Button({
  label,
  onPress,
  secondary,
  danger,
  testID,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.buttonSecondary,
        danger && styles.buttonDanger,
      ]}
    >
      <Text
        style={[styles.buttonText, secondary && styles.buttonSecondaryText]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  error?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.inputError,
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
function Chip<T extends string>({
  value,
  selected,
  label,
  onPress,
}: {
  value: T;
  selected: boolean;
  label: string;
  onPress: (value: T) => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => onPress(value)}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}
function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>⌂</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

function Home({
  store,
  endpoint,
  push,
}: {
  store: MoveStore;
  endpoint: string;
  push: (screen: Screen) => void;
}) {
  const progress = store.progress();
  if (store.loading && store.boxes.length === 0)
    return (
      <ActivityIndicator
        accessibilityLabel="Cargando mudanza"
        style={styles.loader}
        color={colors.aqua}
      />
    );
  if (store.error && store.boxes.length === 0)
    return (
      <Empty
        title="MobileLab no está disponible"
        body={`${store.error}\n${endpoint}`}
        action={
          <Button label="Reintentar" onPress={() => void store.refresh()} />
        }
      />
    );
  return (
    <View style={styles.flex}>
      <Header title="Mudanza en Orden" />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>TODO EN SU LUGAR</Text>
            <Text style={styles.heroTitle}>{progress.percent}% empacado</Text>
            <Text style={styles.heroBody}>
              {store.boxes.length} cajas ·{" "}
              {store.tasks.filter((task) => !task.completed).length} tareas
              pendientes
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: progress.percent }}
              style={styles.progress}
            >
              <View
                style={[styles.progressFill, { width: `${progress.percent}%` }]}
              />
            </View>
          </View>
          <Text style={styles.sectionTitle}>Tu centro de control</Text>
          <MenuCard
            icon="▦"
            title="Cajas y ambientes"
            body="Ubica cada objeto sin abrir todas las cajas."
            onPress={() => push({ name: "boxes" })}
          />
          <MenuCard
            icon="✓"
            title="Plan del día"
            body="Revisa lo importante antes, durante y después."
            onPress={() => push({ name: "tasks" })}
          />
          <MenuCard
            icon="↗"
            title="Resumen"
            body="Detecta pendientes, frágiles y cajas por entregar."
            onPress={() => push({ name: "summary" })}
          />
          <Button
            label="＋ Registrar una caja"
            onPress={() => push({ name: "boxForm" })}
          />
          <Text style={styles.sandbox}>
            Demo sintética · MobileLab local · sin datos personales
          </Text>
        </ScrollView>
      </Shell>
    </View>
  );
}

function MenuCard({
  icon,
  title,
  body,
  onPress,
}: {
  icon: string;
  title: string;
  body: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      style={styles.menu}
    >
      <Text style={styles.menuIcon}>{icon}</Text>
      <View style={styles.menuBody}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuText}>{body}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

function Boxes({
  store,
  onBack,
  push,
}: {
  store: MoveStore;
  onBack: () => void;
  push: (screen: Screen) => void;
}) {
  const [filter, setFilter] = useState<Room | "all">("all");
  const boxes = [...store.boxes]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((box) => filter === "all" || box.room === filter);
  return (
    <View style={styles.flex}>
      <Header title="Cajas" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            <Chip
              value="all"
              selected={filter === "all"}
              label="Todas"
              onPress={setFilter}
            />
            {rooms.map((room) => (
              <Chip
                key={room}
                value={room}
                selected={filter === room}
                label={roomLabel(room)}
                onPress={setFilter}
              />
            ))}
          </ScrollView>
          {boxes.length === 0 ? (
            <Empty
              title="Nada por aquí"
              body="Cambia el filtro o registra una caja para este ambiente."
              action={
                <Button
                  label="Registrar caja"
                  onPress={() => push({ name: "boxForm" })}
                />
              }
            />
          ) : (
            boxes.map((box) => (
              <Pressable
                key={box.id}
                accessibilityRole="button"
                accessibilityLabel={`Abrir ${box.label}, ${statusLabel(box.status)}`}
                onPress={() => push({ name: "box", id: box.id })}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{box.label}</Text>
                  <Text style={styles.status}>{statusLabel(box.status)}</Text>
                </View>
                <Text style={styles.room}>
                  {roomLabel(box.room)} →{" "}
                  {box.destination || "Destino por definir"}
                </Text>
                <Text style={styles.cardBody}>
                  {box.items.filter((item) => item.packed).length}/
                  {box.items.length} objetos empacados ·{" "}
                  {box.items.filter((item) => item.fragile).length} frágiles
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </Shell>
    </View>
  );
}

function BoxForm({
  onBack,
  onSave,
}: {
  onBack: () => void;
  onSave: (value: MoveBox) => Promise<void>;
}) {
  const [label, setLabel] = useState("");
  const [destination, setDestination] = useState("");
  const [room, setRoom] = useState<Room>("kitchen");
  const [error, setError] = useState("");
  const submit = () => {
    if (!label.trim()) {
      setError("Pon una etiqueta reconocible");
      return;
    }
    void onSave({
      id: `box-${Date.now()}`,
      label: label.trim(),
      destination: destination.trim(),
      room,
      status: "open",
      createdAt: new Date().toISOString(),
      items: [],
    });
  };
  return (
    <View style={styles.flex}>
      <Header title="Nueva caja" onBack={onBack} />
      <Shell>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.formTitle}>¿Dónde irá esta caja?</Text>
          <Text style={styles.intro}>
            Usa nombres simples que puedas leer a distancia.
          </Text>
          <Field
            label="Etiqueta"
            value={label}
            onChangeText={setLabel}
            placeholder="Ej. Cocina 01"
            error={error}
          />
          <Field
            label="Destino"
            value={destination}
            onChangeText={setDestination}
            placeholder="Ej. Estante alto"
          />
          <Text style={styles.label}>Ambiente</Text>
          <View style={styles.wrap}>
            {rooms.map((value) => (
              <Chip
                key={value}
                value={value}
                selected={room === value}
                label={roomLabel(value)}
                onPress={setRoom}
              />
            ))}
          </View>
          <Button testID="save-box" label="Guardar caja" onPress={submit} />
        </ScrollView>
      </Shell>
    </View>
  );
}

function BoxDetail({
  store,
  id,
  onBack,
  onDeleted,
}: {
  store: MoveStore;
  id: string;
  onBack: () => void;
  onDeleted: () => void;
}) {
  const box = store.boxById(id);
  const [name, setName] = useState("");
  const [fragile, setFragile] = useState(false);
  if (!box)
    return (
      <Empty
        title="Caja no disponible"
        body="Regresa al inicio."
        action={<Button label="Volver" onPress={onBack} />}
      />
    );
  const saveItem = () => {
    try {
      if (!name.trim()) throw new Error("Describe el objeto");
      void store
        .saveBox(
          addItem(box, {
            id: `item-${Date.now()}`,
            name: name.trim(),
            packed: false,
            fragile,
          }),
        )
        .then((ok) => ok && setName(""));
    } catch (error) {
      Alert.alert(
        "No se pudo añadir",
        error instanceof Error ? error.message : "Error inesperado",
      );
    }
  };
  const advance = () => {
    try {
      void store.saveBox(
        box.status === "open" ? sealBox(box) : deliverBox(box),
      );
    } catch (error) {
      Alert.alert(
        "Revisa la caja",
        error instanceof Error ? error.message : "Error inesperado",
      );
    }
  };
  return (
    <View style={styles.flex}>
      <Header title={box.label} onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.detailHero}>
            <Text style={styles.eyebrow}>
              {roomLabel(box.room).toUpperCase()}
            </Text>
            <Text style={styles.heroTitle}>{statusLabel(box.status)}</Text>
            <Text style={styles.heroBody}>
              {box.destination || "Destino por definir"}
            </Text>
          </View>
          <Text style={styles.sectionTitle}>Contenido</Text>
          {box.items.length === 0 ? (
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                Todavía no registraste objetos.
              </Text>
            </View>
          ) : (
            box.items.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.packed }}
                onPress={() => void store.saveBox(toggleItem(box, item.id))}
                style={styles.item}
              >
                <Text style={[styles.check, item.packed && styles.checkDone]}>
                  {item.packed ? "✓" : ""}
                </Text>
                <View style={styles.itemBody}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  {item.fragile ? (
                    <Text style={styles.fragile}>FRÁGIL</Text>
                  ) : null}
                </View>
              </Pressable>
            ))
          )}
          {box.status === "open" ? (
            <View style={styles.editor}>
              <Field
                label="Nuevo objeto"
                value={name}
                onChangeText={setName}
                placeholder="Ej. 6 tazas"
              />
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: fragile }}
                onPress={() => setFragile((v) => !v)}
                style={styles.fragileToggle}
              >
                <Text style={[styles.check, fragile && styles.checkDone]}>
                  {fragile ? "✓" : ""}
                </Text>
                <Text>Marcar como frágil</Text>
              </Pressable>
              <Button secondary label="Añadir contenido" onPress={saveItem} />
            </View>
          ) : null}
          {box.status !== "delivered" ? (
            <Button
              label={
                box.status === "open" ? "Sellar caja" : "Marcar como entregada"
              }
              onPress={advance}
            />
          ) : null}
          <Button
            secondary
            danger
            label="Eliminar caja"
            onPress={() =>
              Alert.alert(
                "Eliminar caja",
                "Esta acción retira la caja de la demo.",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () =>
                      void store.removeBox(id).then((ok) => ok && onDeleted()),
                  },
                ],
              )
            }
          />
        </ScrollView>
      </Shell>
    </View>
  );
}

function Tasks({ store, onBack }: { store: MoveStore; onBack: () => void }) {
  const [title, setTitle] = useState("");
  const [moment, setMoment] = useState<TaskMoment>("before");
  const [error, setError] = useState("");
  const add = () => {
    if (!title.trim()) {
      setError("Describe una tarea");
      return;
    }
    const task: MoveTask = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      moment,
      dueDate: new Date().toISOString(),
      completed: false,
      note: "Dato de demostración",
    };
    void store.saveTask(task).then((ok) => ok && setTitle(""));
  };
  return (
    <View style={styles.flex}>
      <Header title="Plan del día" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          {moments.map((group) => (
            <View key={group}>
              <Text style={styles.sectionTitle}>{momentLabel(group)}</Text>
              {store.tasks
                .filter((task) => task.moment === group)
                .map((task) => (
                  <Pressable
                    key={task.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: task.completed }}
                    onPress={() => void store.saveTask(toggleTask(task))}
                    style={styles.item}
                  >
                    <Text
                      style={[styles.check, task.completed && styles.checkDone]}
                    >
                      {task.completed ? "✓" : ""}
                    </Text>
                    <Text
                      style={[styles.itemTitle, task.completed && styles.done]}
                    >
                      {task.title}
                    </Text>
                  </Pressable>
                ))}
            </View>
          ))}
          <View style={styles.editor}>
            <Field
              label="Nueva tarea"
              value={title}
              onChangeText={setTitle}
              error={error}
            />
            <View style={styles.wrap}>
              {moments.map((value) => (
                <Chip
                  key={value}
                  value={value}
                  selected={moment === value}
                  label={momentLabel(value)}
                  onPress={setMoment}
                />
              ))}
            </View>
            <Button label="Añadir tarea" onPress={add} />
          </View>
        </ScrollView>
      </Shell>
    </View>
  );
}

function Summary({ store, onBack }: { store: MoveStore; onBack: () => void }) {
  const progress = store.progress();
  const fragile = store.boxes
    .flatMap((box) => box.items)
    .filter((item) => item.fragile).length;
  const delivered = store.boxes.filter(
    (box) => box.status === "delivered",
  ).length;
  return (
    <View style={styles.flex}>
      <Header title="Resumen" onBack={onBack} />
      <Shell>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.metrics}>
            <Metric value={`${progress.percent}%`} label="empacado" />
            <Metric
              value={`${delivered}/${store.boxes.length}`}
              label="entregadas"
            />
            <Metric value={`${fragile}`} label="frágiles" />
          </View>
          <Text style={styles.sectionTitle}>Por ambiente</Text>
          {rooms.map((room) => {
            const count = store.boxes.filter((box) => box.room === room).length;
            return count ? (
              <View key={room} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{roomLabel(room)}</Text>
                <View style={styles.bar}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(12, (count / Math.max(1, store.boxes.length)) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text>{count}</Text>
              </View>
            ) : null;
          })}
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Antes de salir</Text>
            <Text style={styles.noticeText}>
              Revisa que las cajas selladas tengan destino y que las tareas del
              día estén completas. Esta app organiza datos sintéticos; no
              reemplaza inventarios asegurados ni documentos de transporte.
            </Text>
          </View>
        </ScrollView>
      </Shell>
    </View>
  );
}
function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${value} ${label}`}
      style={styles.metric}
    >
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  loader: { flex: 1 },
  shell: { flex: 1, alignSelf: "center" },
  header: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "900",
    color: colors.ink,
  },
  back: { width: 52, minHeight: 44, justifyContent: "center" },
  backText: { fontSize: 40, color: colors.blue, lineHeight: 42 },
  space: { width: 52 },
  content: { padding: 18, paddingBottom: 48, gap: 12 },
  hero: { backgroundColor: colors.blue, borderRadius: 24, padding: 22 },
  detailHero: { backgroundColor: colors.blue, borderRadius: 22, padding: 21 },
  eyebrow: {
    color: "#CDE3DF",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 7,
  },
  heroBody: { color: "#DCEAEC", marginTop: 5 },
  progress: {
    height: 10,
    backgroundColor: "#407784",
    borderRadius: 8,
    marginTop: 18,
    overflow: "hidden",
  },
  progressFill: { height: 10, backgroundColor: "#E6B65E" },
  sectionTitle: {
    color: colors.ink,
    fontWeight: "900",
    fontSize: 20,
    marginTop: 9,
  },
  menu: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  menuIcon: {
    width: 43,
    height: 43,
    lineHeight: 43,
    textAlign: "center",
    borderRadius: 14,
    backgroundColor: colors.pale,
    color: colors.blue,
    fontSize: 21,
    fontWeight: "900",
  },
  menuBody: { flex: 1 },
  menuTitle: { color: colors.ink, fontSize: 17, fontWeight: "900" },
  menuText: { color: colors.muted, marginTop: 3, lineHeight: 19 },
  chevron: { color: colors.aqua, fontSize: 31 },
  button: {
    minHeight: 50,
    backgroundColor: colors.aqua,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 8,
  },
  buttonSecondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.aqua,
  },
  buttonDanger: { borderColor: colors.coral },
  buttonText: { color: colors.white, fontWeight: "900" },
  buttonSecondaryText: { color: colors.aqua },
  sandbox: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    marginTop: 9,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  emptyIcon: { fontSize: 62, color: colors.aqua },
  emptyTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 10,
  },
  emptyBody: {
    color: colors.muted,
    textAlign: "center",
    lineHeight: 21,
    marginVertical: 10,
  },
  chipRow: { gap: 8, paddingBottom: 4 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 22,
  },
  chipSelected: { backgroundColor: colors.blue, borderColor: colors.blue },
  chipText: { color: colors.ink, fontWeight: "700" },
  chipTextSelected: { color: colors.white },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 17,
    borderRadius: 18,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 9 },
  cardTitle: { flex: 1, color: colors.ink, fontSize: 18, fontWeight: "900" },
  status: {
    color: colors.white,
    backgroundColor: colors.aqua,
    borderRadius: 15,
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 4,
    fontWeight: "800",
    fontSize: 11,
  },
  room: { color: colors.aqua, fontWeight: "800", marginTop: 8 },
  cardBody: { color: colors.muted, marginTop: 7 },
  formTitle: { color: colors.ink, fontSize: 28, fontWeight: "900" },
  intro: { color: colors.muted, lineHeight: 21, marginBottom: 9 },
  field: { marginTop: 7 },
  label: { color: colors.ink, fontWeight: "800", marginBottom: 7 },
  input: {
    minHeight: 50,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    color: colors.ink,
  },
  multiline: { minHeight: 100, paddingTop: 12, textAlignVertical: "top" },
  inputError: { borderColor: colors.coral },
  error: { color: colors.coral, marginTop: 5 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  check: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: colors.aqua,
    borderRadius: 8,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "900",
    color: colors.white,
  },
  checkDone: { backgroundColor: colors.aqua },
  itemBody: { flex: 1 },
  itemTitle: { flex: 1, color: colors.ink, fontWeight: "800", fontSize: 16 },
  fragile: {
    color: colors.coral,
    fontSize: 11,
    fontWeight: "900",
    marginTop: 4,
  },
  editor: {
    backgroundColor: colors.pale,
    borderRadius: 18,
    padding: 16,
    marginTop: 8,
  },
  fragileToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 9,
  },
  done: { textDecorationLine: "line-through", color: colors.muted },
  notice: {
    backgroundColor: colors.cream,
    borderLeftWidth: 4,
    borderLeftColor: colors.amber,
    borderRadius: 13,
    padding: 16,
  },
  noticeTitle: { color: colors.ink, fontWeight: "900" },
  noticeText: { color: colors.muted, lineHeight: 20, marginTop: 3 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  metric: {
    width: 145,
    minHeight: 105,
    backgroundColor: colors.blue,
    borderRadius: 17,
    padding: 16,
  },
  metricValue: { color: colors.white, fontSize: 29, fontWeight: "900" },
  metricLabel: { color: "#CDE3DF", marginTop: 4 },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: 13,
    padding: 14,
  },
  summaryLabel: { width: 84, color: colors.ink, fontWeight: "700" },
  bar: {
    flex: 1,
    height: 9,
    backgroundColor: colors.pale,
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: { height: 9, backgroundColor: colors.aqua },
});
