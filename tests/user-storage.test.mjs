import assert from "node:assert/strict";
import test from "node:test";
import { openUserStorage } from "../src/lib/zernixUserStorage.ts";

const key = "zernix.userBundle.v1";

function memoryStorage(initial = null) {
  return {
    raw: initial,
    getItem(name) {
      assert.equal(name, key);
      return this.raw;
    },
    setItem(name, value) {
      assert.equal(name, key);
      this.raw = value;
    },
  };
}

function withNote(bundle, body) {
  return { ...bundle, notes: { "prep:dm": { body, updatedAt: 123 } } };
}

test("при первом запуске запись происходит только после изменения", () => {
  const storage = memoryStorage();
  const session = openUserStorage(storage);
  assert.equal(session.error, null);
  assert.equal(storage.raw, null);
  const updated = withNote(session.bundle, "Проверить карту");
  assert.equal(session.save(updated), null);
  assert.deepEqual(openUserStorage(storage).bundle.notes, updated.notes);
});

test("после превышения квоты повторная запись сохраняет последнюю правку", () => {
  const storage = memoryStorage();
  const session = openUserStorage(storage);
  session.save(withNote(session.bundle, "Старая"));
  const write = storage.setItem;
  storage.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
  assert.equal(session.save(withNote(session.bundle, "Новая")), "write");
  assert.equal(openUserStorage(storage).bundle.notes["prep:dm"].body, "Старая");
  storage.setItem = write;
  assert.equal(session.save(withNote(session.bundle, "Последняя")), null);
  assert.equal(openUserStorage(storage).bundle.notes["prep:dm"].body, "Последняя");
});

test("повреждённые данные не заменяются пустым профилем при редактировании", () => {
  for (const raw of ['{"notes":', "", "null", "[]", '{"notes":"ошибка"}', '{"notes":{"prep:dm":null}}']) {
    const storage = memoryStorage(raw);
    const session = openUserStorage(storage);
    assert.equal(session.error, "read");
    assert.equal(session.save(withNote(session.bundle, "Черновик")), "read");
    assert.equal(storage.raw, raw);
  }
});

test("при запрете чтения не затираем существующие данные", () => {
  const storage = memoryStorage('{"notes":{}}');
  storage.getItem = () => { throw new DOMException("Blocked", "SecurityError"); };
  const session = openUserStorage(storage);
  assert.equal(session.error, "read");
  assert.equal(session.save(withNote(session.bundle, "Черновик")), "read");
  assert.equal(storage.raw, '{"notes":{}}');
});

test("старый флаг автосохранения не влияет на настройки и заметки", () => {
  const storage = memoryStorage(JSON.stringify({
    settings: { autoSaveNotes: false, darkMode: true },
    notes: { "npc:current": { body: "Кузнец", updatedAt: 12 } },
  }));
  const { bundle } = openUserStorage(storage);
  assert.equal(bundle.settings.darkMode, true);
  assert.equal("autoSaveNotes" in bundle.settings, false);
  assert.equal(bundle.notes["npc:current"].body, "Кузнец");
});
